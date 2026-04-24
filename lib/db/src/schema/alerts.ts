import {
  pgTable,
  text,
  timestamp,
  doublePrecision,
  uuid,
} from "drizzle-orm/pg-core";

export const alertsTable = pgTable("alerts", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  kind: text("kind").notNull().default("other"),
  severity: text("severity").notNull().default("medium"),
  status: text("status").notNull().default("active"),
  location: text("location"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  radiusKm: doublePrecision("radius_km"),
  exitInstructions: text("exit_instructions").array().notNull().default([]),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
});

export type Alert = typeof alertsTable.$inferSelect;
export type InsertAlert = typeof alertsTable.$inferInsert;
