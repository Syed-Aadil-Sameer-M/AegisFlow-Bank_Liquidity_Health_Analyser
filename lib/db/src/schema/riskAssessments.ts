import { pgTable, serial, text, numeric, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const riskAssessmentsTable = pgTable("risk_assessments", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  assessedAt: timestamp("assessed_at", { withTimezone: true }).notNull().defaultNow(),
  riskScore: integer("risk_score").notNull(),
  riskLevel: text("risk_level").notNull().default("LOW"),
  lcrRatio: numeric("lcr_ratio", { precision: 8, scale: 4 }).notNull(),
  anomalyDetected: boolean("anomaly_detected").notNull().default(false),
  anomalyDescription: text("anomaly_description"),
  trendAnomaly: boolean("trend_anomaly").notNull().default(false),
});

export const insertRiskAssessmentSchema = createInsertSchema(riskAssessmentsTable).omit({
  id: true,
  assessedAt: true,
});
export type InsertRiskAssessment = z.infer<typeof insertRiskAssessmentSchema>;
export type RiskAssessment = typeof riskAssessmentsTable.$inferSelect;
