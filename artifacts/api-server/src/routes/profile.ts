import { Router, type IRouter, type Response } from "express";
import { eq } from "drizzle-orm";
import { clerkClient, getAuth } from "@clerk/express";
import { db, profilesTable } from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../middlewares/requireAuth";
import { serializeProfile } from "../lib/profileSerializer";

const router: IRouter = Router();

// Get or auto-create the current user's profile
router.get("/me", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;

  const [existing] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.userId, userId));

  if (existing) {
    res.json(serializeProfile(existing));
    return;
  }

  // Bootstrap profile from Clerk user info
  let name = "Volunteer";
  let email: string | null = null;
  let avatarUrl: string | null = null;
  try {
    const user = await clerkClient.users.getUser(userId);
    name =
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
      user.username ||
      user.primaryEmailAddress?.emailAddress?.split("@")[0] ||
      "Volunteer";
    email = user.primaryEmailAddress?.emailAddress ?? null;
    avatarUrl = user.imageUrl ?? null;
  } catch (err) {
    req.log.warn({ err }, "Failed to fetch Clerk user during profile bootstrap");
  }

  const [created] = await db
    .insert(profilesTable)
    .values({
      userId,
      name,
      email,
      avatarUrl,
      role: "volunteer",
      skills: [],
      availability: "available",
    })
    .returning();

  res.json(serializeProfile(created!));
});

// Update profile fields
router.put("/me", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const body = req.body as Record<string, unknown>;

  const updates: Record<string, unknown> = {};
  if (typeof body.name === "string") updates.name = body.name;
  if (Array.isArray(body.skills)) updates.skills = body.skills;
  if (
    body.availability === "available" ||
    body.availability === "busy" ||
    body.availability === "off_duty"
  ) {
    updates.availability = body.availability;
  }
  if (typeof body.bio === "string") updates.bio = body.bio;
  if (typeof body.city === "string") updates.city = body.city;
  if (typeof body.lat === "number") updates.lat = body.lat;
  if (typeof body.lng === "number") updates.lng = body.lng;

  // Ensure profile exists
  const [existing] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.userId, userId));

  let profile = existing;
  if (!profile) {
    [profile] = await db
      .insert(profilesTable)
      .values({
        userId,
        name: typeof body.name === "string" ? body.name : "Volunteer",
        skills: Array.isArray(body.skills) ? (body.skills as string[]) : [],
        availability: "available",
      })
      .returning();
  }

  if (Object.keys(updates).length === 0) {
    res.json(serializeProfile(profile!));
    return;
  }

  const [updated] = await db
    .update(profilesTable)
    .set(updates)
    .where(eq(profilesTable.userId, userId))
    .returning();

  res.json(serializeProfile(updated!));
});

router.post("/me/role", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const { role } = req.body as { role?: string };
  if (role !== "admin" && role !== "volunteer") {
    res.status(400).json({ error: "Invalid role" });
    return;
  }
  const [updated] = await db
    .update(profilesTable)
    .set({ role })
    .where(eq(profilesTable.userId, userId))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }
  res.json(serializeProfile(updated));
});

export default router;
