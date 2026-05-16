import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { financialDataTable, scenariosTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { CreateScenarioBody, RunScenarioSimulationParams, RunScenarioSimulationBody } from "@workspace/api-zod";
import { runSimulation } from "../lib/liquidityEngine";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
};

// GET /api/scenarios
router.get("/", requireAuth, async (req: any, res) => {
  try {
    const records = await db
      .select()
      .from(scenariosTable)
      .where(eq(scenariosTable.userId, req.userId))
      .orderBy(desc(scenariosTable.createdAt));
    return res.json(records);
  } catch (err) {
    req.log.error({ err }, "Failed to list scenarios");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/scenarios
router.post("/", requireAuth, async (req: any, res) => {
  try {
    const body = CreateScenarioBody.parse(req.body);
    const [inserted] = await db
      .insert(scenariosTable)
      .values({
        userId: req.userId,
        name: body.name,
        type: body.type,
        description: body.description ?? null,
        parameters: (body.parameters as any) ?? {},
        lastResult: null,
      })
      .returning();
    return res.status(201).json(inserted);
  } catch (err) {
    req.log.error({ err }, "Failed to create scenario");
    return res.status(400).json({ error: "Invalid data" });
  }
});

// POST /api/scenarios/:id/simulate
router.post("/:id/simulate", requireAuth, async (req: any, res) => {
  try {
    const { id } = RunScenarioSimulationParams.parse({ id: Number(req.params.id) });
    const body = RunScenarioSimulationBody.parse(req.body);

    const [scenario] = await db
      .select()
      .from(scenariosTable)
      .where(eq(scenariosTable.id, id));

    if (!scenario || scenario.userId !== req.userId) {
      return res.status(404).json({ error: "Scenario not found" });
    }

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

    const result = runSimulation(data, {
      withdrawalMultiplier: body.withdrawalMultiplier,
      depositReduction: body.depositReduction ?? undefined,
      interestRateChange: body.interestRateChange ?? undefined,
      durationDays: body.durationDays ?? 30,
      contagionBanks: body.contagionBanks ?? undefined,
    });

    // Save last result
    await db
      .update(scenariosTable)
      .set({ lastResult: result as any })
      .where(eq(scenariosTable.id, id));

    return res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to run simulation");
    return res.status(500).json({ error: "Simulation failed" });
  }
});

// DELETE /api/scenarios/:id
router.delete("/:id", requireAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const [scenario] = await db
      .select()
      .from(scenariosTable)
      .where(eq(scenariosTable.id, id));

    if (!scenario || scenario.userId !== req.userId) {
      return res.status(404).json({ error: "Not found" });
    }

    await db.delete(scenariosTable).where(eq(scenariosTable.id, id));
    return res.status(204).send();
  } catch {
    return res.status(404).json({ error: "Not found" });
  }
});

export default router;
