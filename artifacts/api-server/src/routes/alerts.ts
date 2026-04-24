import { Router, type IRouter } from "express";
import { and, desc, eq, isNull, or } from "drizzle-orm";
import {
  db,
  alertsTable,
  alertAcksTable,
  profilesTable,
  type Alert,
} from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../middlewares/requireAuth";
import { distanceKm, bearingDeg, compassFromBearing } from "../lib/matching";

const router: IRouter = Router();

function serializeAlert(a: Alert) {
  return {
    id: a.id,
    title: a.title,
    message: a.message,
    kind: a.kind,
    severity: a.severity,
    status: a.status,
    location: a.location ?? null,
    lat: a.lat ?? null,
    lng: a.lng ?? null,
    radiusKm: a.radiusKm ?? null,
    exitInstructions: a.exitInstructions ?? [],
    createdBy: a.createdBy ?? null,
    createdAt: a.createdAt.toISOString(),
    resolvedAt: a.resolvedAt ? a.resolvedAt.toISOString() : null,
  };
}

router.get("/alerts", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(alertsTable)
    .orderBy(desc(alertsTable.createdAt));
  res.json(rows.map(serializeAlert));
});

router.post("/alerts", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const body = req.body as Record<string, unknown>;
  if (typeof body.title !== "string" || !body.title.trim()) {
    res.status(400).json({ error: "title is required" });
    return;
  }
  if (typeof body.message !== "string") {
    res.status(400).json({ error: "message is required" });
    return;
  }
  const validKinds = [
    "crowd_panic",
    "fire",
    "earthquake",
    "flood",
    "medical",
    "evacuation",
    "other",
  ];
  const kind = validKinds.includes(body.kind as string)
    ? (body.kind as string)
    : "other";
  const validSeverities = ["low", "medium", "high", "critical"];
  const severity = validSeverities.includes(body.severity as string)
    ? (body.severity as string)
    : "medium";

  const [created] = await db
    .insert(alertsTable)
    .values({
      title: body.title,
      message: body.message,
      kind,
      severity,
      status: "active",
      location: typeof body.location === "string" ? body.location : null,
      lat: typeof body.lat === "number" ? body.lat : null,
      lng: typeof body.lng === "number" ? body.lng : null,
      radiusKm: typeof body.radiusKm === "number" ? body.radiusKm : null,
      exitInstructions: Array.isArray(body.exitInstructions)
        ? (body.exitInstructions as string[])
        : [],
      createdBy: userId,
    })
    .returning();

  res.json(serializeAlert(created!));
});

router.get("/alerts/active", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const lat =
    typeof req.query.lat === "string" ? parseFloat(req.query.lat) : null;
  const lng =
    typeof req.query.lng === "string" ? parseFloat(req.query.lng) : null;

  // Active alerts not acknowledged by this user
  const rows = await db
    .select({
      alert: alertsTable,
      ackUserId: alertAcksTable.userId,
    })
    .from(alertsTable)
    .leftJoin(
      alertAcksTable,
      and(
        eq(alertAcksTable.alertId, alertsTable.id),
        eq(alertAcksTable.userId, userId),
      ),
    )
    .where(
      and(
        eq(alertsTable.status, "active"),
        or(isNull(alertAcksTable.userId), isNull(alertAcksTable.userId)),
      ),
    )
    .orderBy(desc(alertsTable.createdAt));

  const unacked = rows.filter((r) => !r.ackUserId).map((r) => r.alert);

  const enriched = unacked.map((a) => {
    const base = serializeAlert(a);
    if (
      lat != null &&
      lng != null &&
      typeof a.lat === "number" &&
      typeof a.lng === "number"
    ) {
      const d = distanceKm(lat, lng, a.lat, a.lng);
      const b = bearingDeg(lat, lng, a.lat, a.lng);
      // Direction to escape is the *opposite* of the bearing to the alert
      const exitBearing = (b + 180) % 360;
      return {
        ...base,
        distanceKm: d,
        bearing: exitBearing,
        direction: compassFromBearing(exitBearing),
      };
    }
    return { ...base, distanceKm: null, bearing: null, direction: null };
  });

  res.json(enriched);
});

router.post(
  "/alerts/:id/acknowledge",
  requireAuth,
  async (req, res): Promise<void> => {
    const userId = (req as AuthedRequest).userId;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      res.status(400).json({ error: "Missing id" });
      return;
    }
    await db
      .insert(alertAcksTable)
      .values({ alertId: id, userId })
      .onConflictDoNothing();
    res.json({ acknowledged: true, alertId: id });
  },
);

router.post(
  "/alerts/:id/resolve",
  requireAuth,
  async (req, res): Promise<void> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      res.status(400).json({ error: "Missing id" });
      return;
    }
    const [updated] = await db
      .update(alertsTable)
      .set({ status: "resolved", resolvedAt: new Date() })
      .where(eq(alertsTable.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "Alert not found" });
      return;
    }
    res.json(serializeAlert(updated));
  },
);

// Touch profilesTable so the import is used in fewer places
void profilesTable;

export default router;
