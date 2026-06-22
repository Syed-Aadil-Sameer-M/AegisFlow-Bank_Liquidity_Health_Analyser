import { useGetDashboardSummary, useGetDashboardTrends, useGetDashboardAlerts } from "@workspace/api-client-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { ShieldAlert, Timer, TrendingUp, DollarSign, AlertTriangle, CheckCircle, Activity, Zap } from "lucide-react";
import { Link } from "wouter";

function RiskBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    LOW: "text-green-400 bg-green-400/10 border-green-400/30",
    MEDIUM: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
    HIGH: "text-orange-400 bg-orange-400/10 border-orange-400/30",
    CRITICAL: "text-red-400 bg-red-400/10 border-red-400/30",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-bold border ${colors[level] ?? colors.LOW}`}>
      {level}
    </span>
  );
}

function SurvivalBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    SAFE: "text-green-400 bg-green-400/10 border-green-400/30",
    WARNING: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
    CRITICAL: "text-orange-400 bg-orange-400/10 border-orange-400/30",
    CRISIS: "text-red-400 bg-red-400/10 border-red-400/30",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-bold border ${colors[status] ?? colors.SAFE}`}>
      {status}
    </span>
  );
}

function formatCurrency(n: number | undefined | null) {
  if (n == null || isNaN(n)) return "$0";
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({ query: { refetchInterval: 30000 } as any });
  const { data: trends, isLoading: loadingTrends } = useGetDashboardTrends({ days: 30 });
  const { data: alerts } = useGetDashboardAlerts();

  const healthScore = summary?.liquidityHealthScore ?? 0;
  const healthColor = healthScore >= 70 ? "#22c55e" : healthScore >= 40 ? "#f59e0b" : "#ef4444";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Command Center</h1>
          <p className="text-sm text-muted-foreground mt-1 font-mono">
            {summary?.lastUpdated
              ? `Last synced: ${new Date(summary.lastUpdated).toLocaleString()}`
              : "Awaiting data ingestion..."}
          </p>
        </div>
        {summary && <RiskBadge level={summary.riskLevel} />}
      </div>

      {/* KPI Grid */}
      {loadingSummary ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 bg-card border border-border rounded-sm animate-pulse" />
          ))}
        </div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Liquidity Health Score */}
            <div className="col-span-2 lg:col-span-1 bg-card border border-border rounded-sm p-5 flex flex-col gap-2">
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Health Score</div>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold" style={{ color: healthColor }}>{healthScore}</span>
                <span className="text-muted-foreground text-sm mb-1">/100</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${healthScore}%`, backgroundColor: healthColor }} />
              </div>
              <SurvivalBadge status={summary.survivalStatus} />
            </div>

            {/* Cash Balance */}
            <div className="bg-card border border-border rounded-sm p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Cash Balance</span>
              </div>
              <div className="text-2xl font-bold">{formatCurrency(summary.currentBalance)}</div>
              <div className={`text-xs font-medium ${(summary.netFlow || 0) >= 0 ? "text-green-400" : "text-red-400"}`}>
                {(summary.netFlow || 0) >= 0 ? "+" : ""}{formatCurrency(summary.netFlow)} net flow
              </div>
            </div>

            {/* Survival Days */}
            <div className="bg-card border border-border rounded-sm p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-primary" />
                <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Days of Liquidity</span>
              </div>
              <div className="text-2xl font-bold">
                {summary.daysRemaining === null ? "∞" : summary.daysRemaining}
              </div>
              <div className="text-xs text-muted-foreground">
                {summary.daysRemaining === null ? "No burn detected" : `Collapse projected in ${summary.daysRemaining}d`}
              </div>
            </div>

            {/* Risk Score */}
            <div className="bg-card border border-border rounded-sm p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-primary" />
                <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Risk Score</span>
              </div>
              <div className="text-2xl font-bold">{summary.riskScore}<span className="text-sm text-muted-foreground">/100</span></div>
              <RiskBadge level={summary.riskLevel} />
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* LCR Ratio */}
            <div className="bg-card border border-border rounded-sm p-5 flex flex-col gap-2">
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">LCR Ratio</div>
              <div className={`text-2xl font-bold ${(summary.lcrRatio || 0) >= 1 ? "text-green-400" : "text-red-400"}`}>
                {(summary.lcrRatio || 0).toFixed(2)}
              </div>
              <div className="text-xs text-muted-foreground">Min required: 1.00</div>
            </div>

            {/* Total Deposits */}
            <div className="bg-card border border-border rounded-sm p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-400" />
                <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Total Deposits</span>
              </div>
              <div className="text-2xl font-bold text-green-400">{formatCurrency(summary.totalDeposits)}</div>
              <div className="text-xs text-muted-foreground">All time</div>
            </div>

            {/* Total Withdrawals */}
            <div className="bg-card border border-border rounded-sm p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-red-400 rotate-180" />
                <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Total Withdrawals</span>
              </div>
              <div className="text-2xl font-bold text-red-400">{formatCurrency(summary.totalWithdrawals)}</div>
              <div className="text-xs text-muted-foreground">All time</div>
            </div>

            {/* Panic Level */}
            <div className="bg-card border border-border rounded-sm p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Panic Level</span>
              </div>
              <div className={`text-2xl font-bold ${summary.panicLevel === "NONE" ? "text-green-400" : "text-red-400"}`}>
                {summary.panicLevel}
              </div>
              <div className="text-xs text-muted-foreground">{summary.totalRecords} records analyzed</div>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-card border border-border rounded-sm p-12 text-center">
          <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Data Yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Add financial records to activate the ALIS intelligence engine.</p>
          <Link href="/data-input">
            <span className="px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-sm cursor-pointer hover:bg-primary/90">
              Input Financial Data
            </span>
          </Link>
        </div>
      )}

      {/* Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-sm p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Cash Balance Trend (30 days)</h2>
          {loadingTrends ? (
            <div className="h-48 animate-pulse bg-muted rounded" />
          ) : trends && trends.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} tickFormatter={v => formatCurrency(v)} />
                <Tooltip contentStyle={{ backgroundColor: "#0d1829", border: "1px solid #1e293b", borderRadius: "4px", fontSize: 12 }} formatter={(v: number) => [formatCurrency(v), "Balance"]} />
                <Area type="monotone" dataKey="cashBalance" stroke="#00e5ff" strokeWidth={2} fill="url(#balGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No trend data available</div>
          )}
        </div>

        {/* Alerts Panel */}
        <div className="bg-card border border-border rounded-sm p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Active Alerts</h2>
          {alerts && alerts.length > 0 ? (
            <div className="space-y-3">
              {alerts.slice(0, 5).map((alert: any) => (
                <div key={alert.id} className="flex items-start gap-3 text-sm">
                  <AlertTriangle className={`h-4 w-4 mt-0.5 shrink-0 ${alert.severity === "CRITICAL" ? "text-red-400" : "text-yellow-400"}`} />
                  <div>
                    <div className="font-medium text-xs">{alert.type}</div>
                    <div className="text-muted-foreground text-xs mt-0.5">{alert.message}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 gap-2 text-center">
              <CheckCircle className="h-8 w-8 text-green-400" />
              <div className="text-sm text-muted-foreground">No active alerts</div>
            </div>
          )}
        </div>
      </div>

      {/* Net Flow Bar Chart */}
      {trends && trends.length > 0 && (
        <div className="bg-card border border-border rounded-sm p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Daily Net Flow</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} tickFormatter={v => formatCurrency(v)} />
              <Tooltip contentStyle={{ backgroundColor: "#0d1829", border: "1px solid #1e293b", borderRadius: "4px", fontSize: 12 }} formatter={(v: number) => [formatCurrency(v), "Net Flow"]} />
              <Bar dataKey="netFlow" fill="#00e5ff" opacity={0.8} radius={[2, 2, 0, 0]}
                label={false}
                // Color negative bars red
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
