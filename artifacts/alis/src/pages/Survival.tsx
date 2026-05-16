import { useGetSurvivalTimeline } from "@workspace/api-client-react";
import { Timer, Flame, Heart, AlertTriangle, CheckCircle, TrendingDown } from "lucide-react";

function formatCurrency(n: number) {
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

function DoomsdayClock({ days }: { days: number | null }) {
  if (days === null) {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-44 h-44 rounded-full border-4 border-green-400/30 bg-green-400/5 flex items-center justify-center">
          <div className="text-center">
            <div className="text-green-400 text-5xl font-bold">∞</div>
            <div className="text-green-400 text-xs font-mono mt-1">ACCUMULATING</div>
          </div>
          <div className="absolute inset-0 rounded-full border-4 border-green-400 opacity-20 animate-pulse" />
        </div>
        <div className="text-xs text-muted-foreground text-center font-mono">No liquidity threat detected</div>
      </div>
    );
  }

  const urgency = days <= 7 ? "CRISIS" : days <= 14 ? "CRITICAL" : days <= 30 ? "WARNING" : "SAFE";
  const colors = {
    CRISIS: { main: "#ef4444", glow: "rgba(239,68,68,0.3)" },
    CRITICAL: { main: "#f97316", glow: "rgba(249,115,22,0.3)" },
    WARNING: { main: "#f59e0b", glow: "rgba(245,158,11,0.3)" },
    SAFE: { main: "#22c55e", glow: "rgba(34,197,94,0.3)" },
  };
  const c = colors[urgency];

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative w-44 h-44 rounded-full flex items-center justify-center"
        style={{ border: `4px solid ${c.main}40`, backgroundColor: `${c.main}08`, boxShadow: `0 0 40px ${c.glow}` }}
      >
        <div className="text-center">
          <div className="text-5xl font-bold tabular-nums" style={{ color: c.main }}>{days}</div>
          <div className="text-xs font-mono mt-1" style={{ color: c.main }}>DAYS LEFT</div>
        </div>
        {urgency === "CRISIS" && (
          <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping opacity-20" />
        )}
      </div>
      <div className="text-xs text-muted-foreground text-center font-mono">{urgency} — Survival status</div>
    </div>
  );
}

export default function Survival() {
  const { data, isLoading, refetch } = useGetSurvivalTimeline({ query: { refetchInterval: 60000 } as any });

  const statusConfig = {
    SAFE: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-400/10 border-green-400/30", label: "Safe Zone" },
    WARNING: { icon: AlertTriangle, color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30", label: "Warning Zone" },
    CRITICAL: { icon: TrendingDown, color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/30", label: "Critical Zone" },
    CRISIS: { icon: Flame, color: "text-red-400", bg: "bg-red-400/10 border-red-400/30", label: "Crisis — Immediate Action" },
  };

  const cfg = data ? statusConfig[data.survivalStatus] : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Survival Timeline</h1>
          <p className="text-sm text-muted-foreground mt-1">Layer 5 — Liquidity runway & burn-rate analysis</p>
        </div>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 text-sm font-semibold bg-primary/10 text-primary border border-primary/30 rounded-sm hover:bg-primary/20 transition-colors"
        >
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-card border border-border rounded-sm animate-pulse" />
          <div className="h-80 bg-card border border-border rounded-sm animate-pulse" />
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Doomsday Clock */}
            <div className="bg-card border border-border rounded-sm p-8 flex flex-col items-center gap-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Liquidity Doomsday Clock</div>
              <DoomsdayClock days={data.daysRemaining ?? null} />
              {data.collapseDate && (
                <div className="text-center">
                  <div className="text-xs text-muted-foreground">Projected collapse date</div>
                  <div className="text-lg font-bold text-red-400 font-mono">{data.collapseDate}</div>
                </div>
              )}
            </div>

            {/* Metrics */}
            <div className="bg-card border border-border rounded-sm p-6 flex flex-col gap-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Survival Metrics</div>

              {cfg && (
                <div className={`flex items-center gap-3 p-4 rounded-sm border ${cfg.bg}`}>
                  <cfg.icon className={`h-6 w-6 ${cfg.color}`} />
                  <div>
                    <div className={`font-bold ${cfg.color}`}>{cfg.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Current survival status</div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted/30 rounded-sm">
                  <div className="text-xs text-muted-foreground font-mono uppercase">Current Balance</div>
                  <div className="text-xl font-bold mt-1">{formatCurrency(data.currentBalance)}</div>
                </div>
                <div className="p-4 bg-muted/30 rounded-sm">
                  <div className="text-xs text-muted-foreground font-mono uppercase">Daily Burn Rate</div>
                  <div className={`text-xl font-bold mt-1 ${data.netBurnRate > 0 ? "text-red-400" : "text-green-400"}`}>
                    {data.netBurnRate > 0 ? "-" : "+"}{formatCurrency(Math.abs(data.netBurnRate))}/d
                  </div>
                </div>
                <div className="p-4 bg-muted/30 rounded-sm">
                  <div className="text-xs text-muted-foreground font-mono uppercase">Health Score</div>
                  <div className="text-xl font-bold mt-1">{data.liquidityHealthScore}<span className="text-sm text-muted-foreground">/100</span></div>
                  <div className="w-full bg-muted rounded-full h-1.5 mt-2">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        width: `${data.liquidityHealthScore ?? 0}%`,
                        backgroundColor: (data.liquidityHealthScore ?? 0) >= 70 ? "#22c55e" : (data.liquidityHealthScore ?? 0) >= 40 ? "#f59e0b" : "#ef4444"
                      }}
                    />
                  </div>
                </div>
                <div className="p-4 bg-muted/30 rounded-sm">
                  <div className="text-xs text-muted-foreground font-mono uppercase">Days Remaining</div>
                  <div className={`text-xl font-bold mt-1 ${(data.daysRemaining ?? 999) < 30 ? "text-red-400" : "text-green-400"}`}>
                    {data.daysRemaining === null ? "∞" : data.daysRemaining}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interpretation */}
          <div className="bg-card border border-border rounded-sm p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Survival Zone Guide</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { zone: "SAFE", days: "> 90 days", color: "#22c55e", action: "Normal operations. Continue routine monitoring." },
                { zone: "WARNING", days: "30–90 days", color: "#f59e0b", action: "Implement liquidity preservation measures. Increase reserve buffers." },
                { zone: "CRITICAL", days: "7–30 days", color: "#f97316", action: "Activate emergency liquidity facilities. Halt non-essential disbursements." },
                { zone: "CRISIS", days: "< 7 days", color: "#ef4444", action: "Immediate regulator notification. Activate resolution framework." },
              ].map((item) => (
                <div
                  key={item.zone}
                  className="p-4 rounded-sm border"
                  style={{
                    borderColor: data.survivalStatus === item.zone ? item.color : undefined,
                    backgroundColor: data.survivalStatus === item.zone ? `${item.color}10` : undefined,
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs font-bold" style={{ color: item.color }}>{item.zone}</span>
                  </div>
                  <div className="text-xs text-muted-foreground font-mono mb-1">{item.days}</div>
                  <div className="text-xs text-muted-foreground">{item.action}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-card border border-border rounded-sm p-12 text-center">
          <Timer className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Survival Data</h3>
          <p className="text-muted-foreground text-sm">Add financial data to activate the survival timeline engine.</p>
        </div>
      )}
    </div>
  );
}
