import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { financialDataTable, alertsTable } from "@workspace/db";
import { desc, eq, count } from "drizzle-orm";
import { GetDashboardTrendsQueryParams } from "@workspace/api-zod";
import { calculateRisk, calculateSurvival, detectPanic } from "../lib/liquidityEngine";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

// GET /api/dashboard/summary
router.get("/summary", requireAuth, async (req: any, res) => {
  try {
    const rawData = await db
      .select()
      .from(financialDataTable)
      .where(eq(financialDataTable.userId, req.userId))
      .orderBy(financialDataTable.recordDate);

    const data = rawData.map((r) => ({
      recordDate: r.recordDate,
      deposits: Number(r.deposits),
      withdrawals: Number(r.withdrawals),
      cashBalance: Number(r.cashBalance),
      interestRate: Number(r.interestRate),
      netFlow: Number(r.netFlow),
    }));

    const survival = calculateSurvival(data);
    const risk = calculateRisk(data, survival.daysRemaining);
    const panic = detectPanic(data);

    const totalDeposits = data.reduce((s, d) => s + d.deposits, 0);
    const totalWithdrawals = data.reduce((s, d) => s + d.withdrawals, 0);
    const currentBalance = data.length > 0 ? data[data.length - 1].cashBalance : 0;
    const netFlow = totalDeposits - totalWithdrawals;
    const lastUpdated = rawData.length > 0 ? rawData[rawData.length - 1].createdAt.toISOString() : null;

    return res.json({
      totalDeposits,
      totalWithdrawals,
      currentBalance,
      netFlow,
      riskLevel: risk.riskLevel,
      riskScore: risk.riskScore,
      daysRemaining: survival.daysRemaining,
      lcrRatio: risk.lcrRatio,
      liquidityHealthScore: survival.liquidityHealthScore,
      survivalStatus: survival.survivalStatus,
      panicLevel: panic.panicLevel,
      totalRecords: data.length,
      lastUpdated,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard summary");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/dashboard/trends
router.get("/trends", requireAuth, async (req: any, res) => {
  try {
    const query = GetDashboardTrendsQueryParams.parse({
      days: req.query.days ? Number(req.query.days) : 30,
    });

    const rawData = await db
      .select()
      .from(financialDataTable)
      .where(eq(financialDataTable.userId, req.userId))
      .orderBy(desc(financialDataTable.recordDate))
      .limit(query.days!);

    const data = rawData.reverse().map((r, i) => {
      const window = rawData.slice(Math.max(0, i - 6), i + 1);
      const rollingAvg = window.reduce((s, w) => s + Number(w.netFlow), 0) / window.length;
      return {
        date: r.recordDate,
        deposits: Number(r.deposits),
        withdrawals: Number(r.withdrawals),
        netFlow: Number(r.netFlow),
        cashBalance: Number(r.cashBalance),
        rollingAverage: rollingAvg,
      };
    });

    return res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to get trends");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/dashboard/alerts
router.get("/alerts", requireAuth, async (req: any, res) => {
  try {
    const records = await db
      .select()
      .from(alertsTable)
      .where(eq(alertsTable.userId, req.userId))
      .orderBy(desc(alertsTable.triggeredAt))
      .limit(20);
    return res.json(records);
  } catch (err) {
    req.log.error({ err }, "Failed to get alerts");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
