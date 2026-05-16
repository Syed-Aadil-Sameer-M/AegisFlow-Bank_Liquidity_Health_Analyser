import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { financialDataTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { calculateSurvival } from "../lib/liquidityEngine";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

// GET /api/survival
router.get("/", requireAuth, async (req: any, res) => {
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

    const result = calculateSurvival(data);
    return res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get survival timeline");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
