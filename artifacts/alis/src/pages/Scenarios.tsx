import { useState } from "react";
import { useListScenarios, useCreateScenario, useRunScenarioSimulation, useDeleteScenario } from "@workspace/api-client-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { BarChart2, Play, Trash2, Plus, Zap } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

function formatCurrency(n: number) {
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

const PRESET_SCENARIOS = [
  {
    name: "Mild Stress",
    type: "what_if",
    description: "10% increase in withdrawals over 30 days",
    params: { withdrawalMultiplier: 1.1, depositReduction: 1.0, durationDays: 30 },
  },
  {
    name: "Bank Run — Moderate",
    type: "bank_run",
    description: "50% withdrawal spike simulating moderate bank-run scenario",
    params: { withdrawalMultiplier: 1.5, depositReduction: 0.8, durationDays: 14 },
  },
  {
    name: "Systemic Contagion",
    type: "contagion",
    description: "Contagion from 3 peer institutions with doubled withdrawals",
    params: { withdrawalMultiplier: 2.0, depositReduction: 0.7, durationDays: 30, contagionBanks: 3 },
  },
  {
    name: "Severe Crisis",
    type: "bank_run",
    description: "3x withdrawal shock over 7 days — catastrophic scenario",
    params: { withdrawalMultiplier: 3.0, depositReduction: 0.5, durationDays: 7 },
  },
];

export default function Scenarios() {
  const queryClient = useQueryClient();
  const [selectedScenarioId, setSelectedScenarioId] = useState<number | null>(null);
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [simParams, setSimParams] = useState({ withdrawalMultiplier: 1.5, depositReduction: 0.9, durationDays: 30, contagionBanks: 0 });

  const { data: scenarios, isLoading } = useListScenarios();
  const { mutate: createScenario, isPending: isCreating } = useCreateScenario({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/scenarios"] }) },
  });
  const { mutate: runSimulation, isPending: isRunning } = useRunScenarioSimulation({
    mutation: {
      onSuccess: (data) => setSimulationResult(data),
    },
  });
  const { mutate: deleteScenario } = useDeleteScenario({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/scenarios"] }); setSelectedScenarioId(null); setSimulationResult(null); } },
  });

  const handleQuickAdd = (preset: typeof PRESET_SCENARIOS[0]) => {
    createScenario({ data: { name: preset.name, type: preset.type as any, description: preset.description, parameters: preset.params as any } });
  };

  const handleRun = () => {
    if (!selectedScenarioId) return;
    runSimulation({
      id: selectedScenarioId,
      data: { withdrawalMultiplier: simParams.withdrawalMultiplier, depositReduction: simParams.depositReduction, durationDays: simParams.durationDays, contagionBanks: simParams.contagionBanks || undefined },
    });
  };

  const riskColors: Record<string, string> = {
    LOW: "#22c55e", MEDIUM: "#f59e0b", HIGH: "#f97316", CRITICAL: "#ef4444",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Stress Scenarios</h1>
        <p className="text-sm text-muted-foreground mt-1">Layer 7 — What-if simulation engine for systemic stress testing</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Scenario library */}
        <div className="space-y-4">
          {/* Quick add presets */}
          <div className="bg-card border border-border rounded-sm p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Quick Add Scenarios</h2>
            <div className="space-y-2">
              {PRESET_SCENARIOS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handleQuickAdd(preset)}
                  disabled={isCreating}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left bg-muted/30 hover:bg-muted/60 rounded-sm transition-colors disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Saved scenarios */}
          <div className="bg-card border border-border rounded-sm">
            <div className="p-4 border-b border-border">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Saved Scenarios</h2>
            </div>
            {isLoading ? (
              <div className="p-4 space-y-2">
                {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-12 bg-muted animate-pulse rounded-sm" />)}
              </div>
            ) : scenarios && scenarios.length > 0 ? (
              <div className="divide-y divide-border">
                {scenarios.map((scenario: any) => (
                  <div
                    key={scenario.id}
                    onClick={() => { setSelectedScenarioId(scenario.id); setSimulationResult(null); }}
                    className={`p-4 cursor-pointer hover:bg-muted/30 transition-colors ${selectedScenarioId === scenario.id ? "bg-primary/5 border-l-2 border-primary" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-sm">{scenario.name}</div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteScenario({ id: scenario.id }); }}
                        className="p-1 hover:text-red-400 text-muted-foreground transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{scenario.type}</div>
                    {scenario.description && <div className="text-xs text-muted-foreground/70 mt-1">{scenario.description}</div>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">
                <BarChart2 className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                Add a scenario to begin
              </div>
            )}
          </div>
        </div>

        {/* Right: Simulation controls + results */}
        <div className="lg:col-span-2 space-y-4">
          {selectedScenarioId ? (
            <>
              {/* Simulation Parameters */}
              <div className="bg-card border border-border rounded-sm p-6">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Simulation Parameters</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Withdrawal Multiplier</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1.0"
                      max="10.0"
                      value={simParams.withdrawalMultiplier}
                      onChange={(e) => setSimParams({ ...simParams, withdrawalMultiplier: Number(e.target.value) })}
                      className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground"
                    />
                    <div className="text-xs text-muted-foreground mt-1">1.0 = normal, 2.0 = doubled</div>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Deposit Retention Rate</label>
                    <input
                      type="number"
                      step="0.05"
                      min="0.1"
                      max="1.0"
                      value={simParams.depositReduction}
                      onChange={(e) => setSimParams({ ...simParams, depositReduction: Number(e.target.value) })}
                      className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground"
                    />
                    <div className="text-xs text-muted-foreground mt-1">1.0 = full deposits, 0.5 = half</div>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Duration (days)</label>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      max="90"
                      value={simParams.durationDays}
                      onChange={(e) => setSimParams({ ...simParams, durationDays: Number(e.target.value) })}
                      className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Contagion Banks</label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max="20"
                      value={simParams.contagionBanks}
                      onChange={(e) => setSimParams({ ...simParams, contagionBanks: Number(e.target.value) })}
                      className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground"
                    />
                    <div className="text-xs text-muted-foreground mt-1">0 = isolated, N = contagion banks</div>
                  </div>
                </div>
                <button
                  onClick={handleRun}
                  disabled={isRunning}
                  className="mt-4 flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 transition-colors disabled:opacity-50 shadow-[0_0_20px_rgba(0,229,255,0.2)]"
                >
                  <Play className="h-4 w-4" />
                  {isRunning ? "Simulating..." : "Run Simulation"}
                </button>
              </div>

              {/* Results */}
              {simulationResult && (
                <div className="bg-card border border-border rounded-sm p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Simulation Results</h2>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded border"
                      style={{ color: riskColors[simulationResult.riskLevel], backgroundColor: `${riskColors[simulationResult.riskLevel]}20`, borderColor: `${riskColors[simulationResult.riskLevel]}40` }}
                    >
                      {simulationResult.riskLevel}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-3 bg-muted/30 rounded-sm">
                      <div className="text-xs text-muted-foreground">Final Balance</div>
                      <div className="text-lg font-bold mt-1">{formatCurrency(simulationResult.finalBalance)}</div>
                    </div>
                    <div className="p-3 bg-muted/30 rounded-sm">
                      <div className="text-xs text-muted-foreground">Survival Days</div>
                      <div className={`text-lg font-bold mt-1 ${simulationResult.collapseRisk ? "text-red-400" : "text-green-400"}`}>
                        {simulationResult.survivalDays === null ? "All " + simParams.durationDays : simulationResult.survivalDays}
                      </div>
                    </div>
                    <div className="p-3 bg-muted/30 rounded-sm">
                      <div className="text-xs text-muted-foreground">Collapse Risk</div>
                      <div className={`text-lg font-bold mt-1 flex items-center gap-1 ${simulationResult.collapseRisk ? "text-red-400" : "text-green-400"}`}>
                        {simulationResult.collapseRisk ? <><Zap className="h-4 w-4" /> YES</> : "NO"}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-muted/30 rounded-sm text-sm text-muted-foreground">
                    {simulationResult.impactSummary}
                  </div>

                  {simulationResult.projectedBalances?.length > 0 && (
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={simulationResult.projectedBalances}>
                        <defs>
                          <linearGradient id="simGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={riskColors[simulationResult.riskLevel]} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={riskColors[simulationResult.riskLevel]} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} interval={Math.ceil(simulationResult.projectedBalances.length / 6)} />
                        <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} tickFormatter={v => formatCurrency(v)} />
                        <Tooltip contentStyle={{ backgroundColor: "#0d1829", border: "1px solid #1e293b", borderRadius: "4px", fontSize: 12 }} formatter={(v: number) => [formatCurrency(v), "Balance"]} />
                        <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="4 4" />
                        <Area type="monotone" dataKey="predictedBalance" stroke={riskColors[simulationResult.riskLevel]} strokeWidth={2} fill="url(#simGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="bg-card border border-border rounded-sm p-16 text-center h-full flex flex-col items-center justify-center gap-4">
              <BarChart2 className="h-14 w-14 text-muted-foreground/50" />
              <div>
                <h3 className="text-lg font-semibold mb-1">Select a Scenario</h3>
                <p className="text-sm text-muted-foreground">Add a scenario from the presets or library, then select it to configure and run a simulation.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
