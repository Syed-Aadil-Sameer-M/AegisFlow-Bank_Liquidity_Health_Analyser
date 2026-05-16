import { useListInsights, useGenerateInsights, useGetPanicDetection } from "@workspace/api-client-react";
import { BrainCircuit, AlertTriangle, Lightbulb, Zap, CheckCircle, RefreshCw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

function severityColor(severity: string) {
  switch (severity) {
    case "CRITICAL": return { text: "text-red-400", bg: "bg-red-400/10", border: "border-red-400/30", dot: "#ef4444" };
    case "HIGH": return { text: "text-orange-400", bg: "bg-orange-400/10", border: "border-orange-400/30", dot: "#f97316" };
    case "WARNING": return { text: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-400/30", dot: "#f59e0b" };
    default: return { text: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/30", dot: "#3b82f6" };
  }
}

function InsightIcon({ type }: { type: string }) {
  if (type === "PANIC") return <Zap className="h-5 w-5 text-red-400" />;
  if (type === "ADVISOR") return <Lightbulb className="h-5 w-5 text-yellow-400" />;
  return <BrainCircuit className="h-5 w-5 text-primary" />;
}

function PanicLevelBar({ level, score }: { level: string; score: number }) {
  const colors: Record<string, string> = {
    NONE: "#22c55e",
    LOW: "#f59e0b",
    MODERATE: "#f97316",
    HIGH: "#ef4444",
    EXTREME: "#dc2626",
  };
  const color = colors[level] ?? "#22c55e";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground font-mono">Panic Score</span>
        <span className="font-bold" style={{ color }}>{score}/100</span>
      </div>
      <div className="w-full bg-muted rounded-full h-2">
        <div className="h-2 rounded-full transition-all duration-700" style={{ width: `${score}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export default function Insights() {
  const queryClient = useQueryClient();
  const { data: insights, isLoading } = useListInsights();
  const { data: panic } = useGetPanicDetection();
  const { mutate: generate, isPending } = useGenerateInsights({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
        queryClient.invalidateQueries({ queryKey: ["/api/panic-detection"] });
      },
    },
  });

  const handleGenerate = () => generate({ data: { context: "full" } });

  const panicLevelColors: Record<string, string> = {
    NONE: "text-green-400",
    LOW: "text-yellow-400",
    MODERATE: "text-orange-400",
    HIGH: "text-red-400",
    EXTREME: "text-red-500",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Insights</h1>
          <p className="text-sm text-muted-foreground mt-1">Layer 6 — Insights Engine, AI Advisor & Panic Detection</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={isPending}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isPending ? "animate-spin" : ""}`} />
          {isPending ? "Analyzing..." : "Run AI Analysis"}
        </button>
      </div>

      {/* Panic Detection Panel */}
      {panic && (
        <div className={`bg-card border rounded-sm p-6 ${panic.panicLevel !== "NONE" ? "border-red-400/40" : "border-border"}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Zap className={`h-5 w-5 ${panicLevelColors[panic.panicLevel]}`} />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Panic Detection — Layer 6c</h2>
            </div>
            <span className={`text-sm font-bold px-2 py-0.5 rounded border ${panic.panicLevel !== "NONE" ? "text-red-400 bg-red-400/10 border-red-400/30" : "text-green-400 bg-green-400/10 border-green-400/30"}`}>
              {panic.panicLevel}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <PanicLevelBar level={panic.panicLevel} score={panic.panicScore ?? 0} />
              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <span className="text-muted-foreground">Withdrawal Anomaly</span>
                  {panic.withdrawalAnomaly
                    ? <AlertTriangle className="h-4 w-4 text-yellow-400" />
                    : <CheckCircle className="h-4 w-4 text-green-400" />}
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <span className="text-muted-foreground">Bank-Run Signal</span>
                  {panic.bankRunSignal
                    ? <AlertTriangle className="h-4 w-4 text-red-400" />
                    : <CheckCircle className="h-4 w-4 text-green-400" />}
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <span className="text-muted-foreground">Unusual Pattern</span>
                  {panic.unusualWithdrawalPattern
                    ? <AlertTriangle className="h-4 w-4 text-yellow-400" />
                    : <CheckCircle className="h-4 w-4 text-green-400" />}
                </div>
              </div>
            </div>
            <div className="md:col-span-2">
              {panic.description ? (
                <div className="p-4 bg-red-400/5 border border-red-400/20 rounded-sm">
                  <div className="text-xs font-semibold text-red-400 uppercase mb-2">Alert</div>
                  <div className="text-sm text-foreground">{panic.description}</div>
                </div>
              ) : (
                <div className="p-4 bg-green-400/5 border border-green-400/20 rounded-sm flex items-center gap-3">
                  <CheckCircle className="h-6 w-6 text-green-400 shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-green-400">No panic signals detected</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Withdrawal patterns are within historical norms.</div>
                  </div>
                </div>
              )}
              {panic.detectedAt && (
                <div className="text-xs text-muted-foreground mt-3 font-mono">
                  Analysis timestamp: {new Date(panic.detectedAt).toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Insights List */}
      <div className="bg-card border border-border rounded-sm">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Intelligence Reports</h2>
          <span className="text-xs text-muted-foreground">{insights?.length ?? 0} reports</span>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-sm" />)}
          </div>
        ) : insights && insights.length > 0 ? (
          <div className="divide-y divide-border">
            {insights.map((insight: any) => {
              const s = severityColor(insight.severity);
              return (
                <div key={insight.id} className="p-5 hover:bg-muted/20 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className={`mt-0.5 p-2 rounded-sm ${s.bg} ${s.border} border`}>
                      <InsightIcon type={insight.type} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-sm">{insight.title}</h3>
                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded border ${s.text} ${s.bg} ${s.border}`}>{insight.severity}</span>
                        <span className="text-xs text-muted-foreground ml-auto font-mono">
                          {insight.type} · {new Date(insight.generatedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{insight.description}</p>
                      {insight.suggestedAction && (
                        <div className="mt-3 p-3 bg-primary/5 border border-primary/20 rounded-sm">
                          <div className="text-xs font-semibold text-primary uppercase mb-1">Recommended Action</div>
                          <div className="text-xs text-foreground">{insight.suggestedAction}</div>
                        </div>
                      )}
                      {insight.actionRequired && (
                        <div className="mt-2 flex items-center gap-1.5 text-xs text-yellow-400">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Action required
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center">
            <BrainCircuit className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Intelligence Reports</h3>
            <p className="text-muted-foreground text-sm mb-4">Run AI Analysis to generate insights from your financial data.</p>
            <button onClick={handleGenerate} disabled={isPending} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-sm hover:bg-primary/90 disabled:opacity-50">
              {isPending ? "Analyzing..." : "Run AI Analysis"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
