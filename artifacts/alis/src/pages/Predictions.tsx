import { useState } from "react";
import { useListPredictions, useGeneratePrediction } from "@workspace/api-client-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Activity, TrendingUp, TrendingDown, Minus, RefreshCw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

function formatCurrency(n: number) {
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function Predictions() {
  const [forecastDays, setForecastDays] = useState(30);
  const queryClient = useQueryClient();
  const { data: predictions, isLoading } = useListPredictions();
  const { mutate: generate, isPending } = useGeneratePrediction({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/predictions"] });
      },
    },
  });

  const latest = predictions?.[0];
  const chartData = latest?.forecastData as any[] ?? [];

  const trendIcons = {
    improving: TrendingUp,
    stable: Minus,
    declining: TrendingDown,
    critical: TrendingDown,
  };
  const trendColors = {
    improving: "text-green-400",
    stable: "text-blue-400",
    declining: "text-yellow-400",
    critical: "text-red-400",
  };

  const TrendIcon = latest ? trendIcons[latest.trendDirection as keyof typeof trendIcons] ?? Activity : Activity;
  const trendColor = latest ? trendColors[latest.trendDirection as keyof typeof trendColors] ?? "" : "";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Prediction Engine</h1>
          <p className="text-sm text-muted-foreground mt-1">Layer 3 — 30-day time-series forecasting with confidence bands</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={forecastDays}
            onChange={(e) => setForecastDays(Number(e.target.value))}
            className="bg-card border border-border text-sm rounded-sm px-3 py-2 text-foreground"
          >
            <option value={7}>7 days</option>
            <option value={14}>14 days</option>
            <option value={30}>30 days</option>
            <option value={60}>60 days</option>
            <option value={90}>90 days</option>
          </select>
          <button
            onClick={() => generate({ data: { forecastDays } })}
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isPending ? "animate-spin" : ""}`} />
            {isPending ? "Forecasting..." : "Generate Forecast"}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-16 bg-card border border-border rounded-sm animate-pulse" />
          <div className="h-72 bg-card border border-border rounded-sm animate-pulse" />
        </div>
      ) : latest ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-sm p-5">
              <div className="text-xs text-muted-foreground font-mono uppercase">Projected Balance</div>
              <div className="text-2xl font-bold mt-1">{formatCurrency(latest.futureBalanceProjection)}</div>
              <div className="text-xs text-muted-foreground mt-1">End of forecast period</div>
            </div>
            <div className="bg-card border border-border rounded-sm p-5">
              <div className="text-xs text-muted-foreground font-mono uppercase">Trend Direction</div>
              <div className={`flex items-center gap-2 text-xl font-bold mt-1 ${trendColor}`}>
                <TrendIcon className="h-5 w-5" />
                {latest.trendDirection?.toUpperCase()}
              </div>
            </div>
            <div className="bg-card border border-border rounded-sm p-5">
              <div className="text-xs text-muted-foreground font-mono uppercase">Confidence Score</div>
              <div className="text-2xl font-bold mt-1">
                {latest.confidenceScore?.toFixed(0)}<span className="text-sm text-muted-foreground">%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5 mt-2">
                <div className="h-1.5 rounded-full bg-primary" style={{ width: `${latest.confidenceScore ?? 0}%` }} />
              </div>
            </div>
            <div className="bg-card border border-border rounded-sm p-5">
              <div className="text-xs text-muted-foreground font-mono uppercase">Forecast Days</div>
              <div className="text-2xl font-bold mt-1">{latest.forecastDays}</div>
              <div className="text-xs text-muted-foreground mt-1">Generated {new Date(latest.generatedAt).toLocaleDateString()}</div>
            </div>
          </div>

          {/* Forecast Chart */}
          <div className="bg-card border border-border rounded-sm p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Balance Forecast with 95% Confidence Bands
            </h2>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="ciGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} interval={Math.ceil(chartData.length / 8)} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} tickFormatter={v => formatCurrency(v)} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0d1829", border: "1px solid #1e293b", borderRadius: "4px", fontSize: 12 }}
                    formatter={(v: number, name: string) => [formatCurrency(v), name]}
                    labelStyle={{ color: "#94a3b8", marginBottom: 4 }}
                  />
                  <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="4 4" opacity={0.5} />
                  <Area type="monotone" dataKey="upperBound" stroke="none" fill="url(#ciGrad)" name="Upper Band" />
                  <Area type="monotone" dataKey="lowerBound" stroke="none" fill="white" fillOpacity={0} name="Lower Band" />
                  <Area type="monotone" dataKey="predictedBalance" stroke="#00e5ff" strokeWidth={2} fill="url(#predGrad)" name="Predicted Balance" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No forecast data</div>
            )}
          </div>

          {/* History */}
          {predictions && predictions.length > 1 && (
            <div className="bg-card border border-border rounded-sm p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Forecast History</h2>
              <div className="space-y-2">
                {predictions.slice(0, 5).map((pred: any) => (
                  <div key={pred.id} className="flex items-center gap-4 p-3 bg-muted/30 rounded-sm text-sm">
                    <div className="text-muted-foreground text-xs font-mono">{new Date(pred.generatedAt).toLocaleDateString()}</div>
                    <div className="font-medium">{pred.forecastDays}d forecast</div>
                    <div className="ml-auto flex items-center gap-4">
                      <span className={trendColors[pred.trendDirection as keyof typeof trendColors] ?? ""}>{pred.trendDirection?.toUpperCase()}</span>
                      <span className="text-muted-foreground">{formatCurrency(pred.futureBalanceProjection)}</span>
                      <span className="text-muted-foreground">{pred.confidenceScore?.toFixed(0)}% conf.</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-card border border-border rounded-sm p-12 text-center">
          <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Forecasts Yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Add financial data then generate your first forecast.</p>
          <button
            onClick={() => generate({ data: { forecastDays } })}
            disabled={isPending}
            className="px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-sm hover:bg-primary/90 disabled:opacity-50"
          >
            {isPending ? "Forecasting..." : "Generate First Forecast"}
          </button>
        </div>
      )}
    </div>
  );
}
