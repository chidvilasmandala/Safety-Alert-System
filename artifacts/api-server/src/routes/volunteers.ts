import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, profilesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { serializeProfile } from "../lib/profileSerializer";

const router: IRouter = Router();

router.get("/volunteers", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db.select().from(profilesTable);
  res.json(rows.map(serializeProfile));
});

router.get("/volunteers/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!id) {
    res.status(400).json({ error: "Missing id" });
    return;
  }
  const [row] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Volunteer not found" });
    return;
  }
  res.json(serializeProfile(row));
});

export default router;
