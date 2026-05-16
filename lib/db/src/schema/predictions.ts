import { pgTable, serial, text, numeric, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const predictionsTable = pgTable("predictions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
  forecastDays: integer("forecast_days").notNull().default(30),
  forecastData: jsonb("forecast_data").notNull().default([]),
  futureBalanceProjection: numeric("future_balance_projection", { precision: 20, scale: 2 }).notNull(),
  trendDirection: text("trend_direction").notNull().default("stable"),
  confidenceScore: numeric("confidence_score", { precision: 5, scale: 2 }),
});

export const insertPredictionSchema = createInsertSchema(predictionsTable).omit({
  id: true,
  generatedAt: true,
});
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type Prediction = typeof predictionsTable.$inferSelect;
