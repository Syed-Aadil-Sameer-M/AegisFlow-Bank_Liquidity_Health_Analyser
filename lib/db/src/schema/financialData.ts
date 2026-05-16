import { pgTable, serial, text, numeric, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const financialDataTable = pgTable("financial_data", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  recordDate: date("record_date").notNull(),
  deposits: numeric("deposits", { precision: 20, scale: 2 }).notNull(),
  withdrawals: numeric("withdrawals", { precision: 20, scale: 2 }).notNull(),
  cashBalance: numeric("cash_balance", { precision: 20, scale: 2 }).notNull(),
  interestRate: numeric("interest_rate", { precision: 8, scale: 4 }).notNull(),
  netFlow: numeric("net_flow", { precision: 20, scale: 2 }).notNull(),
  rollingTrend: numeric("rolling_trend", { precision: 20, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFinancialDataSchema = createInsertSchema(financialDataTable).omit({
  id: true,
  createdAt: true,
});
export type InsertFinancialData = z.infer<typeof insertFinancialDataSchema>;
export type FinancialData = typeof financialDataTable.$inferSelect;
