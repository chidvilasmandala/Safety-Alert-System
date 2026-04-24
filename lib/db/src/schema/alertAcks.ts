import { pgTable, text, timestamp, uuid, primaryKey } from "drizzle-orm/pg-core";

export const alertAcksTable = pgTable(
  "alert_acks",
  {
    alertId: uuid("alert_id").notNull(),
    userId: text("user_id").notNull(),
    acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.alertId, table.userId] }),
  }),
);

export type AlertAck = typeof alertAcksTable.$inferSelect;
export type InsertAlertAck = typeof alertAcksTable.$inferInsert;
