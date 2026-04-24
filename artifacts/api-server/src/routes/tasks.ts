import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, tasksTable, profilesTable, type Profile } from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../middlewares/requireAuth";
import { serializeTask } from "../lib/taskSerializer";
import { rankVolunteers, scoreMatch } from "../lib/matching";

const router: IRouter = Router();

async function loadAssignee(
  assignedTo: string | null,
): Promise<Profile | null> {
  if (!assignedTo) return null;
  const [row] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.id, assignedTo));
  return row ?? null;
}

router.get("/tasks", requireAuth, async (req, res): Promise<void> => {
  const status = req.query.status;
  let rows;
  if (
    status === "open" ||
    status === "assigned" ||
    status === "in_progress" ||
    status === "completed"
  ) {
    rows = await db
      .select()
      .from(tasksTable)
      .where(eq(tasksTable.status, status))
      .orderBy(desc(tasksTable.createdAt));
  } else {
    rows = await db
      .select()
      .from(tasksTable)
      .orderBy(desc(tasksTable.createdAt));
  }

  // Fetch assignees in batch
  const assigneeIds = rows
    .map((t) => t.assignedTo)
    .filter((x): x is string => !!x);
  let assignees: Profile[] = [];
  if (assigneeIds.length > 0) {
    assignees = await db.select().from(profilesTable);
  }
  const assigneeMap = new Map(assignees.map((p) => [p.id, p]));

  res.json(rows.map((t) => serializeTask(t, assigneeMap.get(t.assignedTo ?? "") ?? null)));
});

router.post("/tasks", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const body = req.body as Record<string, unknown>;

  if (typeof body.title !== "string" || !body.title.trim()) {
    res.status(400).json({ error: "title is required" });
    return;
  }
  if (typeof body.description !== "string") {
    res.status(400).json({ error: "description is required" });
    return;
  }
  if (!Array.isArray(body.skills)) {
    res.status(400).json({ error: "skills must be an array" });
    return;
  }

  const priority =
    body.priority === "low" ||
    body.priority === "medium" ||
    body.priority === "high" ||
    body.priority === "critical"
      ? body.priority
      : "medium";

  const [created] = await db
    .insert(tasksTable)
    .values({
      title: body.title,
      description: body.description,
      skills: body.skills as string[],
      priority,
      status: "open",
      location: typeof body.location === "string" ? body.location : null,
      lat: typeof body.lat === "number" ? body.lat : null,
      lng: typeof body.lng === "number" ? body.lng : null,
      scheduledFor:
        typeof body.scheduledFor === "string"
          ? new Date(body.scheduledFor)
          : null,
      createdBy: userId,
    })
    .returning();

  res.json(serializeTask(created!));
});

router.get("/tasks/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!id) {
    res.status(400).json({ error: "Missing id" });
    return;
  }
  const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, id));
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  const assignee = await loadAssignee(task.assignedTo);
  res.json(serializeTask(task, assignee));
});

router.put("/tasks/:id/status", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!id) {
    res.status(400).json({ error: "Missing id" });
    return;
  }
  const { status } = req.body as { status?: string };
  if (
    status !== "open" &&
    status !== "assigned" &&
    status !== "in_progress" &&
    status !== "completed"
  ) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }

  const updates: Record<string, unknown> = { status };
  if (status === "completed") updates.completedAt = new Date();

  const [updated] = await db
    .update(tasksTable)
    .set(updates)
    .where(eq(tasksTable.id, id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  const assignee = await loadAssignee(updated.assignedTo);
  res.json(serializeTask(updated, assignee));
});

router.post("/tasks/:id/assign", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!id) {
    res.status(400).json({ error: "Missing id" });
    return;
  }
  const { volunteerId } = req.body as { volunteerId?: string };
  if (typeof volunteerId !== "string" || !volunteerId) {
    res.status(400).json({ error: "volunteerId required" });
    return;
  }
  const [volunteer] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.id, volunteerId));
  if (!volunteer) {
    res.status(404).json({ error: "Volunteer not found" });
    return;
  }

  const [updated] = await db
    .update(tasksTable)
    .set({ assignedTo: volunteerId, status: "assigned", assignedAt: new Date() })
    .where(eq(tasksTable.id, id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json(serializeTask(updated, volunteer));
});

router.post(
  "/tasks/:id/auto-assign",
  requireAuth,
  async (req, res): Promise<void> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      res.status(400).json({ error: "Missing id" });
      return;
    }
    const [task] = await db
      .select()
      .from(tasksTable)
      .where(eq(tasksTable.id, id));
    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    const volunteers = await db.select().from(profilesTable);
    const ranked = rankVolunteers(task, volunteers);
    const best = ranked[0];
    if (!best) {
      res.status(400).json({ error: "No volunteers available" });
      return;
    }
    const [updated] = await db
      .update(tasksTable)
      .set({
        assignedTo: best.volunteer.id,
        status: "assigned",
        assignedAt: new Date(),
      })
      .where(eq(tasksTable.id, id))
      .returning();
    res.json(serializeTask(updated!, best.volunteer));
  },
);

router.get(
  "/tasks/:id/matches",
  requireAuth,
  async (req, res): Promise<void> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      res.status(400).json({ error: "Missing id" });
      return;
    }
    const [task] = await db
      .select()
      .from(tasksTable)
      .where(eq(tasksTable.id, id));
    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    const volunteers = await db.select().from(profilesTable);
    const ranked = rankVolunteers(task, volunteers);
    res.json(
      ranked.map((r) => ({
        volunteer: {
          id: r.volunteer.id,
          userId: r.volunteer.userId,
          name: r.volunteer.name,
          email: r.volunteer.email ?? null,
          avatarUrl: r.volunteer.avatarUrl ?? null,
          role: r.volunteer.role,
          skills: r.volunteer.skills ?? [],
          availability: r.volunteer.availability,
          bio: r.volunteer.bio ?? null,
          city: r.volunteer.city ?? null,
          lat: r.volunteer.lat ?? null,
          lng: r.volunteer.lng ?? null,
          createdAt: r.volunteer.createdAt.toISOString(),
        },
        score: r.score,
        skillScore: r.skillScore,
        locationScore: r.locationScore,
        availabilityScore: r.availabilityScore,
        matchingSkills: r.matchingSkills,
        distanceKm: r.distanceKm,
      })),
    );
  },
);

router.get("/me/tasks", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const [profile] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.userId, userId));
  if (!profile) {
    res.json([]);
    return;
  }
  const rows = await db
    .select()
    .from(tasksTable)
    .where(eq(tasksTable.assignedTo, profile.id))
    .orderBy(desc(tasksTable.createdAt));
  res.json(rows.map((t) => serializeTask(t, profile)));
});

export { scoreMatch };
export default router;
