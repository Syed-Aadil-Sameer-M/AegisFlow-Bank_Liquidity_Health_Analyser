import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { financialDataTable } from "@workspace/db";
import { desc, eq, sql } from "drizzle-orm";
import {
  ListFinancialDataQueryParams,
  CreateFinancialDataBody,
  GetFinancialDataParams,
  DeleteFinancialDataParams,
} from "@workspace/api-zod";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

// GET /api/financial-data
router.get("/", requireAuth, async (req: any, res) => {
  try {
    const query = ListFinancialDataQueryParams.parse({
      limit: req.query.limit ? Number(req.query.limit) : 30,
      offset: req.query.offset ? Number(req.query.offset) : 0,
    });
    const records = await db
      .select()
      .from(financialDataTable)
      .where(eq(financialDataTable.userId, req.userId))
      .orderBy(desc(financialDataTable.recordDate))
      .limit(query.limit!)
      .offset(query.offset!);

    return res.json(
      records.map((r) => ({
        ...r,
        deposits: Number(r.deposits),
        withdrawals: Number(r.withdrawals),
        cashBalance: Number(r.cashBalance),
        interestRate: Number(r.interestRate),
        netFlow: Number(r.netFlow),
        rollingTrend: r.rollingTrend != null ? Number(r.rollingTrend) : null,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list financial data");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/financial-data
router.post("/", requireAuth, async (req: any, res) => {
  try {
    const body = CreateFinancialDataBody.parse(req.body);
    const netFlow = body.deposits - body.withdrawals;

    // Calculate rolling trend (7-day average)
    const recent = await db
      .select()
      .from(financialDataTable)
      .where(eq(financialDataTable.userId, req.userId))
      .orderBy(desc(financialDataTable.recordDate))
      .limit(6);

    const window = [...recent.map((r) => Number(r.netFlow)), netFlow];
    const rollingTrend = window.reduce((s, v) => s + v, 0) / window.length;

    const [inserted] = await db
      .insert(financialDataTable)
      .values({
        userId: req.userId,
        recordDate: body.recordDate instanceof Date
          ? body.recordDate.toISOString().split("T")[0]
          : String(body.recordDate),
        deposits: String(body.deposits),
        withdrawals: String(body.withdrawals),
        cashBalance: String(body.cashBalance),
        interestRate: String(body.interestRate),
        netFlow: String(netFlow),
        rollingTrend: String(rollingTrend),
        notes: body.notes ?? null,
      })
      .returning();

    return res.status(201).json({
      ...inserted,
      deposits: Number(inserted.deposits),
      withdrawals: Number(inserted.withdrawals),
      cashBalance: Number(inserted.cashBalance),
      interestRate: Number(inserted.interestRate),
      netFlow: Number(inserted.netFlow),
      rollingTrend: inserted.rollingTrend != null ? Number(inserted.rollingTrend) : null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create financial data");
    return res.status(400).json({ error: "Invalid data" });
  }
});

// GET /api/financial-data/:id
router.get("/:id", requireAuth, async (req: any, res) => {
  try {
    const { id } = GetFinancialDataParams.parse({ id: Number(req.params.id) });
    const [record] = await db
      .select()
      .from(financialDataTable)
      .where(eq(financialDataTable.id, id));

    if (!record || record.userId !== req.userId) {
      return res.status(404).json({ error: "Not found" });
    }
    return res.json({
      ...record,
      deposits: Number(record.deposits),
      withdrawals: Number(record.withdrawals),
      cashBalance: Number(record.cashBalance),
      interestRate: Number(record.interestRate),
      netFlow: Number(record.netFlow),
      rollingTrend: record.rollingTrend != null ? Number(record.rollingTrend) : null,
    });
  } catch {
    return res.status(404).json({ error: "Not found" });
  }
});

// DELETE /api/financial-data/:id
router.delete("/:id", requireAuth, async (req: any, res) => {
  try {
    const { id } = DeleteFinancialDataParams.parse({ id: Number(req.params.id) });
    const [record] = await db
      .select()
      .from(financialDataTable)
      .where(eq(financialDataTable.id, id));

    if (!record || record.userId !== req.userId) {
      return res.status(404).json({ error: "Not found" });
    }
    await db.delete(financialDataTable).where(eq(financialDataTable.id, id));
    return res.status(204).send();
  } catch {
    return res.status(404).json({ error: "Not found" });
  }
});

export default router;
