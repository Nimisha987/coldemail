import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const outreach = sqliteTable("outreach", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("session_id").notNull(),
  founderId: text("founder_id").notNull(),
  subject: text("subject"),
  body: text("body"),
  status: text("status").default("drafted"), // drafted | sent | replied | followup
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});