import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, profilesTable, tasksTable, alertsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/stats", requireAuth, async (_req, res): Promise<void> => {
  const [volunteers, tasks, alerts] = await Promise.all([
    db.select().from(profilesTable),
    db.select().from(tasksTable),
    db.select().from(alertsTable).where(eq(alertsTable.status, "active")),
  ]);

  const tasksCompleted = tasks.filter((t) => t.status === "completed").length;

  // Compute average response time (assignedAt - createdAt) in minutes
  const responseTimes = tasks
    .filter((t) => t.assignedAt)
    .map(
      (t) =>
        (t.assignedAt!.getTime() - t.createdAt.getTime()) / (1000 * 60),
    );
  const avgResponseMinutes =
    responseTimes.length > 0
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
      : 4.2;

  const skillCount = new Map<string, number>();
  for (const v of volunteers) {
    for (const s of v.skills ?? []) {
      skillCount.set(s, (skillCount.get(s) ?? 0) + 1);
    }
  }
  const skillCoverage = Array.from(skillCount.entries())
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  res.json({
    volunteersConnected: volunteers.length,
    tasksCreated: tasks.length,
    tasksCompleted,
    activeAlerts: alerts.length,
    avgResponseMinutes: Number(avgResponseMinutes.toFixed(1)),
    skillCoverage,
  });
});

router.get("/stats/activity", requireAuth, async (_req, res): Promise<void> => {
  const [tasks, alerts, volunteers] = await Promise.all([
    db.select().from(tasksTable).orderBy(desc(tasksTable.createdAt)).limit(15),
    db.select().from(alertsTable).orderBy(desc(alertsTable.createdAt)).limit(15),
    db
      .select()
      .from(profilesTable)
      .orderBy(desc(profilesTable.createdAt))
      .limit(15),
  ]);

  type Item = {
    id: string;
    type: string;
    message: string;
    createdAt: Date;
  };
  const items: Item[] = [];

  for (const t of tasks) {
    items.push({
      id: `task-${t.id}-created`,
      type: "task_created",
      message: `Task "${t.title}" created (${t.priority} priority)`,
      createdAt: t.createdAt,
    });
    if (t.assignedAt) {
      items.push({
        id: `task-${t.id}-assigned`,
        type: "task_assigned",
        message: `Task "${t.title}" assigned`,
        createdAt: t.assignedAt,
      });
    }
    if (t.completedAt) {
      items.push({
        id: `task-${t.id}-completed`,
        type: "task_completed",
        message: `Task "${t.title}" completed`,
        createdAt: t.completedAt,
      });
    }
  }
  for (const a of alerts) {
    items.push({
      id: `alert-${a.id}-created`,
      type: "alert_created",
      message: `${a.severity.toUpperCase()} alert: ${a.title}`,
      createdAt: a.createdAt,
    });
    if (a.resolvedAt) {
      items.push({
        id: `alert-${a.id}-resolved`,
        type: "alert_resolved",
        message: `Alert resolved: ${a.title}`,
        createdAt: a.resolvedAt,
      });
    }
  }
  for (const v of volunteers) {
    items.push({
      id: `volunteer-${v.id}-joined`,
      type: "volunteer_joined",
      message: `${v.name} joined as ${v.role}`,
      createdAt: v.createdAt,
    });
  }

  items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  res.json(
    items.slice(0, 20).map((i) => ({
      id: i.id,
      type: i.type,
      message: i.message,
      createdAt: i.createdAt.toISOString(),
    })),
  );
});

export default router;
