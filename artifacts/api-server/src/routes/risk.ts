import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { financialDataTable, riskAssessmentsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { calculateRisk, calculateSurvival } from "../lib/liquidityEngine";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

// GET /api/risk
router.get("/", requireAuth, async (req: any, res) => {
  try {
    const records = await db
      .select()
      .from(riskAssessmentsTable)
      .where(eq(riskAssessmentsTable.userId, req.userId))
      .orderBy(desc(riskAssessmentsTable.assessedAt))
      .limit(30);

    return res.json(
      records.map((r) => ({
        ...r,
        lcrRatio: Number(r.lcrRatio),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list risk assessments");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/risk/current — computes real-time risk from latest data
router.get("/current", requireAuth, async (req: any, res) => {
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

    // Persist assessment
    const [inserted] = await db
      .insert(riskAssessmentsTable)
      .values({
        userId: req.userId,
        riskScore: risk.riskScore,
        riskLevel: risk.riskLevel,
        lcrRatio: String(risk.lcrRatio),
        anomalyDetected: risk.anomalyDetected,
        anomalyDescription: risk.anomalyDescription,
        trendAnomaly: risk.trendAnomaly,
      })
      .returning();

    return res.json({
      ...inserted,
      lcrRatio: Number(inserted.lcrRatio),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get current risk");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
