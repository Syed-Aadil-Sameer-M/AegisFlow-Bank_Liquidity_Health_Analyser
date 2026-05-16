import { useState } from "react";
import { useListFinancialData, useCreateFinancialData, useDeleteFinancialData } from "@workspace/api-client-react";
import { Database, Plus, Trash2, TrendingUp, TrendingDown, Upload } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

function formatCurrency(n: number) {
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

const DEMO_DATA = [
  { recordDate: "2026-04-16", deposits: 850000, withdrawals: 620000, cashBalance: 5200000, interestRate: 5.25, notes: "Normal trading day" },
  { recordDate: "2026-04-17", deposits: 920000, withdrawals: 680000, cashBalance: 5440000, interestRate: 5.25, notes: "" },
  { recordDate: "2026-04-18", deposits: 780000, withdrawals: 730000, cashBalance: 5490000, interestRate: 5.25, notes: "" },
  { recordDate: "2026-04-19", deposits: 400000, withdrawals: 890000, cashBalance: 5000000, interestRate: 5.25, notes: "Weekend liquidity drop" },
  { recordDate: "2026-04-20", deposits: 350000, withdrawals: 950000, cashBalance: 4400000, interestRate: 5.25, notes: "" },
  { recordDate: "2026-04-21", deposits: 870000, withdrawals: 650000, cashBalance: 4620000, interestRate: 5.25, notes: "Recovery Monday" },
  { recordDate: "2026-04-22", deposits: 910000, withdrawals: 670000, cashBalance: 4860000, interestRate: 5.25, notes: "" },
  { recordDate: "2026-04-23", deposits: 760000, withdrawals: 880000, cashBalance: 4740000, interestRate: 5.25, notes: "Large withdrawal detected" },
  { recordDate: "2026-04-24", deposits: 500000, withdrawals: 1100000, cashBalance: 4140000, interestRate: 5.25, notes: "Unusual withdrawal spike" },
  { recordDate: "2026-04-25", deposits: 450000, withdrawals: 1250000, cashBalance: 3340000, interestRate: 5.25, notes: "High outflows continue" },
  { recordDate: "2026-04-26", deposits: 380000, withdrawals: 1400000, cashBalance: 2320000, interestRate: 5.25, notes: "ALERT: Accelerating withdrawals" },
  { recordDate: "2026-04-27", deposits: 290000, withdrawals: 1600000, cashBalance: 1010000, interestRate: 5.25, notes: "CRITICAL: Near-collapse conditions" },
];

export default function DataInput() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    recordDate: new Date().toISOString().split("T")[0],
    deposits: "",
    withdrawals: "",
    cashBalance: "",
    interestRate: "5.25",
    notes: "",
  });
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);

  const { data: records, isLoading } = useListFinancialData({ limit: 50 }, { query: { staleTime: 10000 } as any });
  const { mutate: createRecord, isPending } = useCreateFinancialData({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/financial-data"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/trends"] });
        setForm({ recordDate: new Date().toISOString().split("T")[0], deposits: "", withdrawals: "", cashBalance: "", interestRate: "5.25", notes: "" });
      },
    },
  });
  const { mutate: deleteRecord } = useDeleteFinancialData({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/financial-data"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/trends"] });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.deposits || !form.withdrawals || !form.cashBalance) return;
    createRecord({
      data: {
        recordDate: form.recordDate,
        deposits: Number(form.deposits),
        withdrawals: Number(form.withdrawals),
        cashBalance: Number(form.cashBalance),
        interestRate: Number(form.interestRate),
        notes: form.notes || undefined,
      },
    });
  };

  const loadDemoData = async () => {
    setIsLoadingDemo(true);
    for (const row of DEMO_DATA) {
      await new Promise<void>((resolve, reject) => {
        createRecord(
          { data: { recordDate: row.recordDate, deposits: row.deposits, withdrawals: row.withdrawals, cashBalance: row.cashBalance, interestRate: row.interestRate, notes: row.notes || undefined } },
          { onSuccess: () => resolve(), onError: () => resolve() }
        );
      });
      await new Promise(r => setTimeout(r, 80));
    }
    setIsLoadingDemo(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Data Input</h1>
          <p className="text-sm text-muted-foreground mt-1">Layer 1 — Ingest financial data to activate the ALIS intelligence engine</p>
        </div>
        <button
          onClick={loadDemoData}
          disabled={isLoadingDemo || isPending}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-muted border border-border rounded-sm hover:bg-muted/80 transition-colors disabled:opacity-50"
        >
          <Upload className={`h-4 w-4 ${isLoadingDemo ? "animate-bounce" : ""}`} />
          {isLoadingDemo ? "Loading Demo..." : "Load Demo Dataset"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Form */}
        <div className="lg:col-span-1">
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-sm p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Add Daily Record</h2>

            <div>
              <label className="text-xs text-muted-foreground block mb-1">Record Date</label>
              <input
                type="date"
                required
                value={form.recordDate}
                onChange={(e) => setForm({ ...form, recordDate: e.target.value })}
                className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Deposits ($)</label>
              <input
                type="number"
                required
                placeholder="e.g. 850000"
                value={form.deposits}
                onChange={(e) => setForm({ ...form, deposits: e.target.value })}
                className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Withdrawals ($)</label>
              <input
                type="number"
                required
                placeholder="e.g. 620000"
                value={form.withdrawals}
                onChange={(e) => setForm({ ...form, withdrawals: e.target.value })}
                className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Cash Balance ($)</label>
              <input
                type="number"
                required
                placeholder="e.g. 5200000"
                value={form.cashBalance}
                onChange={(e) => setForm({ ...form, cashBalance: e.target.value })}
                className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Interest Rate (%)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="e.g. 5.25"
                value={form.interestRate}
                onChange={(e) => setForm({ ...form, interestRate: e.target.value })}
                className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Notes (optional)</label>
              <textarea
                placeholder="e.g. Large institutional withdrawal"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
                className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {isPending ? "Adding..." : "Add Record"}
            </button>
          </form>
        </div>

        {/* Records Table */}
        <div className="lg:col-span-2 bg-card border border-border rounded-sm">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Financial Records</h2>
            <span className="text-xs text-muted-foreground">{records?.length ?? 0} records</span>
          </div>

          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-10 bg-muted animate-pulse rounded-sm" />)}
            </div>
          ) : records && records.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Deposits</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Withdrawals</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Net Flow</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Balance</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Rate</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {records.map((r: any) => {
                    const netFlow = r.netFlow ?? (r.deposits - r.withdrawals);
                    return (
                      <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{r.recordDate}</td>
                        <td className="px-4 py-3 text-right text-green-400 font-mono text-xs">{formatCurrency(r.deposits)}</td>
                        <td className="px-4 py-3 text-right text-red-400 font-mono text-xs">{formatCurrency(r.withdrawals)}</td>
                        <td className="px-4 py-3 text-right font-mono text-xs">
                          <span className={`flex items-center justify-end gap-1 ${netFlow >= 0 ? "text-green-400" : "text-red-400"}`}>
                            {netFlow >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {formatCurrency(Math.abs(netFlow))}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs">{formatCurrency(r.cashBalance)}</td>
                        <td className="px-4 py-3 text-center font-mono text-xs text-muted-foreground">{r.interestRate?.toFixed(2)}%</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => deleteRecord({ id: r.id })}
                            className="p-1 hover:text-red-400 text-muted-foreground/50 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Records Yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Add your first daily financial record or load the demo dataset to see ALIS in action.</p>
              <button
                onClick={loadDemoData}
                disabled={isLoadingDemo}
                className="px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-sm hover:bg-primary/90 disabled:opacity-50"
              >
                {isLoadingDemo ? "Loading..." : "Load Demo Dataset"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
