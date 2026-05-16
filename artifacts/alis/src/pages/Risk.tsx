import { useGetCurrentRisk, useListRiskAssessments } from "@workspace/api-client-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { ShieldAlert, AlertTriangle, CheckCircle, TrendingDown, Activity } from "lucide-react";

function RiskMeter({ score }: { score: number }) {
  const angle = -135 + (score / 100) * 270;
  const color = score < 25 ? "#22c55e" : score < 50 ? "#f59e0b" : score < 75 ? "#f97316" : "#ef4444";
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-48 h-28">
        <svg viewBox="0 0 200 120" className="w-full h-full">
          {/* Gauge arc background */}
          <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#1e293b" strokeWidth="16" strokeLinecap="round" />
          {/* Green zone */}
          <path d="M 20 100 A 80 80 0 0 1 60 32" fill="none" stroke="#22c55e" strokeWidth="16" strokeLinecap="round" opacity="0.3" />
          {/* Yellow zone */}
          <path d="M 60 32 A 80 80 0 0 1 100 20" fill="none" stroke="#f59e0b" strokeWidth="16" opacity="0.3" />
          {/* Orange zone */}
          <path d="M 100 20 A 80 80 0 0 1 140 32" fill="none" stroke="#f97316" strokeWidth="16" opacity="0.3" />
          {/* Red zone */}
          <path d="M 140 32 A 80 80 0 0 1 180 100" fill="none" stroke="#ef4444" strokeWidth="16" strokeLinecap="round" opacity="0.3" />
          {/* Needle */}
          <g transform={`rotate(${angle}, 100, 100)`}>
            <line x1="100" y1="100" x2="100" y2="28" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <circle cx="100" cy="100" r="6" fill={color} />
          </g>
        </svg>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-3xl font-bold" style={{ color }}>
          {score}
        </div>
      </div>
      <div className="text-xs text-muted-foreground">Risk Score /100</div>
    </div>
  );
}

export default function Risk() {
  const { data: current, isLoading, refetch, isFetching } = useGetCurrentRisk({ query: { staleTime: 30000 } as any });
  const { data: history } = useListRiskAssessments();

  const historyChartData = history?.slice(-30).reverse().map((r: any, i: number) => ({
    index: i + 1,
    score: r.riskScore,
    level: r.riskLevel,
  })) ?? [];

  const levelColor: Record<string, string> = {
    LOW: "#22c55e",
    MEDIUM: "#f59e0b",
    HIGH: "#f97316",
    CRITICAL: "#ef4444",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Risk Engine</h1>
          <p className="text-sm text-muted-foreground mt-1">Layer 4 — Real-time liquidity risk assessment & anomaly detection</p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="px-4 py-2 text-sm font-semibold bg-primary/10 text-primary border border-primary/30 rounded-sm hover:bg-primary/20 transition-colors disabled:opacity-50"
        >
          {isFetching ? "Recalculating..." : "Recalculate Risk"}
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-64 bg-card border border-border rounded-sm animate-pulse" />)}
        </div>
      ) : current ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Gauge */}
            <div className="bg-card border border-border rounded-sm p-6 flex flex-col items-center gap-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current Risk Score</div>
              <RiskMeter score={current.riskScore} />
              <div className="text-center">
                <span
                  className="text-lg font-bold px-3 py-1 rounded"
                  style={{ color: levelColor[current.riskLevel], backgroundColor: `${levelColor[current.riskLevel]}20` }}
                >
                  {current.riskLevel} RISK
                </span>
              </div>
            </div>

            {/* LCR & Metrics */}
            <div className="bg-card border border-border rounded-sm p-6 space-y-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Key Metrics</div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">LCR Ratio</span>
                    <span className={`font-bold ${current.lcrRatio >= 1 ? "text-green-400" : "text-red-400"}`}>
                      {current.lcrRatio.toFixed(3)}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${current.lcrRatio >= 1 ? "bg-green-400" : "bg-red-400"}`}
                      style={{ width: `${Math.min(100, current.lcrRatio * 50)}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Regulatory minimum: 1.000</div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-sm">
                  {current.anomalyDetected ? (
                    <AlertTriangle className="h-5 w-5 text-yellow-400 shrink-0" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-green-400 shrink-0" />
                  )}
                  <div>
                    <div className="text-sm font-medium">
                      {current.anomalyDetected ? "Anomaly Detected" : "No Anomalies"}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {current.anomalyDescription ?? "All patterns within normal parameters"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-sm">
                  {current.trendAnomaly ? (
                    <TrendingDown className="h-5 w-5 text-orange-400 shrink-0" />
                  ) : (
                    <Activity className="h-5 w-5 text-green-400 shrink-0" />
                  )}
                  <div>
                    <div className="text-sm font-medium">
                      {current.trendAnomaly ? "Trend Anomaly" : "Stable Trend"}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {current.trendAnomaly ? "Consecutive declining net flow pattern" : "Net flow trend is stable"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Level Legend */}
            <div className="bg-card border border-border rounded-sm p-6 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Risk Classification</div>
              {[
                { level: "LOW", range: "0–24", desc: "Institution is healthy. Routine monitoring sufficient.", color: "#22c55e" },
                { level: "MEDIUM", range: "25–49", desc: "Elevated watch. Initiate enhanced reporting protocols.", color: "#f59e0b" },
                { level: "HIGH", range: "50–74", desc: "Intervention required. Activate liquidity contingency plan.", color: "#f97316" },
                { level: "CRITICAL", range: "75–100", desc: "Emergency state. Engage regulators and stabilization funds.", color: "#ef4444" },
              ].map((item) => (
                <div key={item.level} className={`p-3 rounded-sm border ${current.riskLevel === item.level ? "border-opacity-60" : "border-border"}`} style={current.riskLevel === item.level ? { borderColor: item.color, backgroundColor: `${item.color}10` } : {}}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs font-bold" style={{ color: item.color }}>{item.level}</span>
                    <span className="text-xs text-muted-foreground ml-auto">{item.range}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* History Chart */}
          {historyChartData.length > 1 && (
            <div className="bg-card border border-border rounded-sm p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Risk Score History</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={historyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="index" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} label={{ value: "Assessment #", position: "insideBottomRight", offset: -5, fill: "#64748b", fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#0d1829", border: "1px solid #1e293b", borderRadius: "4px", fontSize: 12 }} />
                  <ReferenceLine y={25} stroke="#22c55e" strokeDasharray="4 4" opacity={0.5} />
                  <ReferenceLine y={50} stroke="#f59e0b" strokeDasharray="4 4" opacity={0.5} />
                  <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 4" opacity={0.5} />
                  <Line type="monotone" dataKey="score" stroke="#00e5ff" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      ) : (
        <div className="bg-card border border-border rounded-sm p-12 text-center">
          <ShieldAlert className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Risk Data</h3>
          <p className="text-muted-foreground text-sm">Add financial data and click Recalculate Risk to generate an assessment.</p>
        </div>
      )}
    </div>
  );
}
