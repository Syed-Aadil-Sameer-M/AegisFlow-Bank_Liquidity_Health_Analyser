import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { financialDataTable, predictionsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { GeneratePredictionBody } from "@workspace/api-zod";
import { generateForecast } from "../lib/liquidityEngine";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

// GET /api/predictions
router.get("/", requireAuth, async (req: any, res) => {
  try {
    const records = await db
      .select()
      .from(predictionsTable)
      .where(eq(predictionsTable.userId, req.userId))
      .orderBy(desc(predictionsTable.generatedAt))
      .limit(10);

    return res.json(
      records.map((r) => ({
        ...r,
        futureBalanceProjection: Number(r.futureBalanceProjection),
        confidenceScore: r.confidenceScore != null ? Number(r.confidenceScore) : null,
        forecastData: r.forecastData as any[],
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list predictions");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/predictions/generate
router.post("/generate", requireAuth, async (req: any, res) => {
  try {
    const body = GeneratePredictionBody.parse(req.body);
    const forecastDays = body.forecastDays ?? 30;

    // Get all financial data for this user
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

    const { forecastData, futureBalanceProjection, trendDirection, confidenceScore } =
      generateForecast(data, forecastDays);

    const [inserted] = await db
      .insert(predictionsTable)
      .values({
        userId: req.userId,
        forecastDays,
        forecastData: forecastData as any,
        futureBalanceProjection: String(futureBalanceProjection),
        trendDirection,
        confidenceScore: String(confidenceScore),
      })
      .returning();

    return res.json({
      ...inserted,
      futureBalanceProjection: Number(inserted.futureBalanceProjection),
      confidenceScore: inserted.confidenceScore != null ? Number(inserted.confidenceScore) : null,
      forecastData: inserted.forecastData as any[],
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate prediction");
    return res.status(400).json({ error: "Failed to generate prediction" });
  }
});

export default router;
