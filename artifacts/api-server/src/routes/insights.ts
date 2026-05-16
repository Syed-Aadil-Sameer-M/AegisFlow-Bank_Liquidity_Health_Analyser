import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { financialDataTable, insightsTable, alertsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { GenerateInsightsBody } from "@workspace/api-zod";
import { calculateRisk, calculateSurvival, detectPanic } from "../lib/liquidityEngine";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

// GET /api/insights
router.get("/", requireAuth, async (req: any, res) => {
  try {
    const records = await db
      .select()
      .from(insightsTable)
      .where(eq(insightsTable.userId, req.userId))
      .orderBy(desc(insightsTable.generatedAt))
      .limit(20);
    return res.json(records);
  } catch (err) {
    req.log.error({ err }, "Failed to list insights");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/insights/generate
router.post("/generate", requireAuth, async (req: any, res) => {
  try {
    const body = GenerateInsightsBody.parse(req.body);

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

    const insightsToInsert: any[] = [];

    // Layer 6a - Insight Generator: Explain WHY risk is elevated
    if (risk.riskLevel !== "LOW") {
      insightsToInsert.push({
        userId: req.userId,
        type: "INSIGHT",
        title: `${risk.riskLevel} Risk Detected`,
        description: risk.anomalyDescription ||
          `Your liquidity risk score is ${risk.riskScore}/100. LCR ratio is ${risk.lcrRatio.toFixed(2)} (minimum 1.0 required). ${survival.daysRemaining !== null ? `At current burn rate, liquidity lasts ${survival.daysRemaining} days.` : "Positive net flow — accumulating reserves."}`,
        severity: risk.riskLevel === "CRITICAL" ? "CRITICAL" : risk.riskLevel === "HIGH" ? "HIGH" : "WARNING",
        actionRequired: risk.riskLevel === "HIGH" || risk.riskLevel === "CRITICAL",
        suggestedAction: null,
      });
    }

    // Layer 6b - AI Advisor: Suggest actions to prevent collapse
    if (survival.survivalStatus !== "SAFE" && survival.daysRemaining !== null) {
      const advisorAction = survival.daysRemaining < 14
        ? "IMMEDIATE: Draw down credit facilities, halt non-critical disbursements, and contact regulators."
        : survival.daysRemaining < 30
          ? "Contact correspondent banks for emergency liquidity support. Review deposit retention strategies."
          : "Monitor daily and build liquidity buffers. Consider adjusting loan-to-deposit ratios.";

      insightsToInsert.push({
        userId: req.userId,
        type: "ADVISOR",
        title: "Liquidity Preservation Strategy",
        description: `Survival engine projects ${survival.daysRemaining} days of liquidity at the current net burn rate of ${survival.netBurnRate.toLocaleString("en-US", { style: "currency", currency: "USD" })}/day.`,
        severity: survival.survivalStatus === "CRISIS" ? "CRITICAL" : survival.survivalStatus === "CRITICAL" ? "HIGH" : "WARNING",
        actionRequired: true,
        suggestedAction: advisorAction,
      });
    }

    // Layer 6c - Panic Detection
    if (panic.panicLevel !== "NONE") {
      insightsToInsert.push({
        userId: req.userId,
        type: "PANIC",
        title: `${panic.panicLevel} Withdrawal Anomaly Detected`,
        description: panic.description || "Abnormal withdrawal patterns detected.",
        severity: panic.panicLevel === "EXTREME" ? "CRITICAL" : panic.panicLevel === "HIGH" ? "HIGH" : "WARNING",
        actionRequired: panic.bankRunSignal,
        suggestedAction: panic.bankRunSignal
          ? "Activate bank-run contingency plan. Engage regulatory communication protocols."
          : "Monitor withdrawal patterns closely over the next 48 hours.",
      });
    }

    // Positive insight if all is well
    if (insightsToInsert.length === 0) {
      insightsToInsert.push({
        userId: req.userId,
        type: "INSIGHT",
        title: "Liquidity Position Healthy",
        description: `Risk score ${risk.riskScore}/100. LCR ratio ${risk.lcrRatio.toFixed(2)}. ${survival.liquidityHealthScore}% liquidity health score. No anomalies detected.`,
        severity: "INFO",
        actionRequired: false,
        suggestedAction: null,
      });
    }

    const inserted = await db
      .insert(insightsTable)
      .values(insightsToInsert)
      .returning();

    // Also create alerts for high-severity issues
    if (risk.riskLevel === "HIGH" || risk.riskLevel === "CRITICAL") {
      await db.insert(alertsTable).values({
        userId: req.userId,
        type: "RISK",
        message: `${risk.riskLevel} risk detected — score ${risk.riskScore}/100`,
        severity: risk.riskLevel === "CRITICAL" ? "CRITICAL" : "HIGH",
        acknowledged: false,
      });
    }

    return res.json(inserted);
  } catch (err) {
    req.log.error({ err }, "Failed to generate insights");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/panic-detection
router.get("/panic", requireAuth, async (req: any, res) => {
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

    const result = detectPanic(data);
    return res.json({ ...result, detectedAt: new Date().toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to detect panic");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
