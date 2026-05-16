// ALIS Liquidity Intelligence Engine
// Implements Layers 2-7: Data Processing, Prediction, Risk, Survival, Insights, Stress Simulation

export interface FinancialDataPoint {
  recordDate: string;
  deposits: number;
  withdrawals: number;
  cashBalance: number;
  interestRate: number;
  netFlow: number;
}

export interface ForecastPoint {
  date: string;
  predictedBalance: number;
  predictedNetFlow: number;
  upperBound: number;
  lowerBound: number;
}

export interface RiskResult {
  riskScore: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  lcrRatio: number;
  anomalyDetected: boolean;
  anomalyDescription: string | null;
  trendAnomaly: boolean;
}

export interface SurvivalResult {
  daysRemaining: number | null;
  netBurnRate: number;
  currentBalance: number;
  collapseDate: string | null;
  survivalStatus: "SAFE" | "WARNING" | "CRITICAL" | "CRISIS";
  liquidityHealthScore: number;
}

export interface PanicResult {
  panicLevel: "NONE" | "LOW" | "MODERATE" | "HIGH" | "EXTREME";
  withdrawalAnomaly: boolean;
  bankRunSignal: boolean;
  unusualWithdrawalPattern: boolean;
  panicScore: number;
  description: string | null;
}

// Layer 2 - Data Processing: calculate net flows and rolling trends
export function processFinancialData(data: FinancialDataPoint[]): FinancialDataPoint[] {
  return data.map((d, i) => {
    const netFlow = d.deposits - d.withdrawals;
    // 7-day rolling average
    const window = data.slice(Math.max(0, i - 6), i + 1);
    const rollingAvg = window.reduce((s, w) => s + (w.deposits - w.withdrawals), 0) / window.length;
    return { ...d, netFlow, rollingTrend: rollingAvg } as FinancialDataPoint & { rollingTrend: number };
  });
}

// Layer 3 - Prediction Engine: time-series 30-day forecast using linear regression + seasonality
export function generateForecast(data: FinancialDataPoint[], days: number): {
  forecastData: ForecastPoint[];
  futureBalanceProjection: number;
  trendDirection: "improving" | "stable" | "declining" | "critical";
  confidenceScore: number;
} {
  if (data.length === 0) {
    const today = new Date();
    const forecastData: ForecastPoint[] = Array.from({ length: days }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() + i + 1);
      return {
        date: d.toISOString().split("T")[0],
        predictedBalance: 100000,
        predictedNetFlow: 0,
        upperBound: 110000,
        lowerBound: 90000,
      };
    });
    return { forecastData, futureBalanceProjection: 100000, trendDirection: "stable", confidenceScore: 50 };
  }

  // Calculate trend using linear regression on net flows
  const n = data.length;
  const xs = data.map((_, i) => i);
  const ys = data.map(d => d.netFlow);
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  const slope = xs.reduce((s, x, i) => s + (x - meanX) * (ys[i] - meanY), 0) /
    (xs.reduce((s, x) => s + (x - meanX) ** 2, 0) || 1);
  const intercept = meanY - slope * meanX;

  // Standard deviation for confidence bands
  const residuals = ys.map((y, i) => y - (slope * i + intercept));
  const stdDev = Math.sqrt(residuals.reduce((s, r) => s + r ** 2, 0) / (n || 1));

  const lastBalance = data[data.length - 1].cashBalance;
  const lastDate = new Date(data[data.length - 1].recordDate);

  const forecastData: ForecastPoint[] = Array.from({ length: days }, (_, i) => {
    const predictedNetFlow = slope * (n + i) + intercept;
    const predictedBalance = Math.max(0, lastBalance + predictedNetFlow * (i + 1));
    const uncertainty = stdDev * Math.sqrt(i + 1) * 1.96; // 95% CI
    const d = new Date(lastDate);
    d.setDate(d.getDate() + i + 1);
    return {
      date: d.toISOString().split("T")[0],
      predictedBalance,
      predictedNetFlow,
      upperBound: predictedBalance + uncertainty,
      lowerBound: Math.max(0, predictedBalance - uncertainty),
    };
  });

  const futureBalanceProjection = forecastData[forecastData.length - 1].predictedBalance;
  const avgNetFlow = meanY;
  const confidenceScore = Math.min(95, Math.max(30, 85 - (stdDev / (Math.abs(meanY) + 1)) * 10));

  let trendDirection: "improving" | "stable" | "declining" | "critical";
  if (slope > 1000) trendDirection = "improving";
  else if (slope > -500) trendDirection = "stable";
  else if (slope > -2000) trendDirection = "declining";
  else trendDirection = "critical";

  return { forecastData, futureBalanceProjection, trendDirection, confidenceScore };
}

// Layer 4 - Risk Engine: score 0-100, classify LOW/MEDIUM/HIGH/CRITICAL
export function calculateRisk(data: FinancialDataPoint[], survivalDays: number | null): RiskResult {
  if (data.length === 0) {
    return {
      riskScore: 0, riskLevel: "LOW", lcrRatio: 1.5,
      anomalyDetected: false, anomalyDescription: null, trendAnomaly: false,
    };
  }

  const recent = data.slice(-7);
  const avgNetFlow = recent.reduce((s, d) => s + d.netFlow, 0) / recent.length;
  const lastBalance = data[data.length - 1].cashBalance;
  const avgWithdrawals = recent.reduce((s, d) => s + d.withdrawals, 0) / recent.length;
  const avgDeposits = recent.reduce((s, d) => s + d.deposits, 0) / recent.length;

  // LCR ratio: cash_balance / (30-day stressed outflows)
  // Simplified: balance / (30 * avg_withdrawals) - regulatory min is 1.0
  const stressedOutflows = avgWithdrawals * 30;
  const lcrRatio = stressedOutflows > 0 ? lastBalance / stressedOutflows : 2.0;

  // Risk score components (0-100 scale)
  let score = 0;

  // 1. Survival days component (40 points)
  if (survivalDays === null) score += 0;
  else if (survivalDays < 7) score += 40;
  else if (survivalDays < 14) score += 32;
  else if (survivalDays < 30) score += 24;
  else if (survivalDays < 60) score += 12;
  else if (survivalDays < 90) score += 5;

  // 2. LCR ratio component (25 points)
  if (lcrRatio < 0.5) score += 25;
  else if (lcrRatio < 0.75) score += 20;
  else if (lcrRatio < 1.0) score += 15;
  else if (lcrRatio < 1.25) score += 8;
  else if (lcrRatio < 1.5) score += 3;

  // 3. Net flow trend component (20 points)
  if (avgNetFlow < -50000) score += 20;
  else if (avgNetFlow < -20000) score += 15;
  else if (avgNetFlow < -5000) score += 10;
  else if (avgNetFlow < 0) score += 5;

  // 4. Balance adequacy (15 points)
  const monthlyExpenses = avgWithdrawals * 30;
  const coverageRatio = monthlyExpenses > 0 ? lastBalance / monthlyExpenses : 3;
  if (coverageRatio < 0.5) score += 15;
  else if (coverageRatio < 1) score += 10;
  else if (coverageRatio < 2) score += 5;

  score = Math.min(100, score);

  let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  if (score < 25) riskLevel = "LOW";
  else if (score < 50) riskLevel = "MEDIUM";
  else if (score < 75) riskLevel = "HIGH";
  else riskLevel = "CRITICAL";

  // Anomaly detection: sudden spike in withdrawals
  let anomalyDetected = false;
  let anomalyDescription: string | null = null;
  let trendAnomaly = false;

  if (data.length >= 3) {
    const prev = data.slice(-4, -1);
    const prevAvgWithdrawals = prev.reduce((s, d) => s + d.withdrawals, 0) / prev.length;
    const lastWithdrawals = data[data.length - 1].withdrawals;
    if (lastWithdrawals > prevAvgWithdrawals * 2) {
      anomalyDetected = true;
      anomalyDescription = `Withdrawal spike detected: ${((lastWithdrawals / prevAvgWithdrawals - 1) * 100).toFixed(0)}% above recent average`;
    }

    // Trend anomaly: consecutive declining net flows
    const last5 = data.slice(-5).map(d => d.netFlow);
    trendAnomaly = last5.length >= 3 && last5.every((v, i) => i === 0 || v < last5[i - 1]);
    if (trendAnomaly && !anomalyDetected) {
      anomalyDescription = "Consistently declining net flow trend detected";
    }
  }

  return { riskScore: score, riskLevel, lcrRatio, anomalyDetected, anomalyDescription, trendAnomaly };
}

// Layer 5 - Survival Engine
export function calculateSurvival(data: FinancialDataPoint[]): SurvivalResult {
  if (data.length === 0) {
    return {
      daysRemaining: null, netBurnRate: 0, currentBalance: 0,
      collapseDate: null, survivalStatus: "SAFE", liquidityHealthScore: 80,
    };
  }

  const recent = data.slice(-7);
  const avgNetFlow = recent.reduce((s, d) => s + d.netFlow, 0) / recent.length;
  const currentBalance = data[data.length - 1].cashBalance;
  const netBurnRate = -avgNetFlow; // positive = burning cash

  let daysRemaining: number | null = null;
  let collapseDate: string | null = null;

  if (netBurnRate > 0 && currentBalance > 0) {
    daysRemaining = Math.floor(currentBalance / netBurnRate);
    const collapse = new Date();
    collapse.setDate(collapse.getDate() + daysRemaining);
    collapseDate = collapse.toISOString().split("T")[0];
  } else if (netBurnRate <= 0) {
    // Cash accumulating — no collapse
    daysRemaining = null;
    collapseDate = null;
  }

  let survivalStatus: "SAFE" | "WARNING" | "CRITICAL" | "CRISIS";
  if (daysRemaining === null) survivalStatus = "SAFE";
  else if (daysRemaining > 90) survivalStatus = "SAFE";
  else if (daysRemaining > 30) survivalStatus = "WARNING";
  else if (daysRemaining > 7) survivalStatus = "CRITICAL";
  else survivalStatus = "CRISIS";

  // Liquidity Health Score: 0-100 gamified
  let healthScore = 100;
  if (netBurnRate > 0) {
    const burnFactor = Math.min(100, (netBurnRate / (currentBalance + 1)) * 365 * 100);
    healthScore = Math.max(0, 100 - burnFactor);
  }
  if (daysRemaining !== null) {
    if (daysRemaining < 7) healthScore = Math.min(healthScore, 10);
    else if (daysRemaining < 14) healthScore = Math.min(healthScore, 25);
    else if (daysRemaining < 30) healthScore = Math.min(healthScore, 45);
    else if (daysRemaining < 90) healthScore = Math.min(healthScore, 70);
  }

  return {
    daysRemaining,
    netBurnRate,
    currentBalance,
    collapseDate,
    survivalStatus,
    liquidityHealthScore: Math.round(healthScore),
  };
}

// Layer 6c - Panic Detection
export function detectPanic(data: FinancialDataPoint[]): PanicResult {
  if (data.length < 3) {
    return {
      panicLevel: "NONE", withdrawalAnomaly: false, bankRunSignal: false,
      unusualWithdrawalPattern: false, panicScore: 0, description: null,
    };
  }

  const recent = data.slice(-3);
  const historical = data.slice(0, -3);
  const avgHistoricalWithdrawals = historical.length > 0
    ? historical.reduce((s, d) => s + d.withdrawals, 0) / historical.length
    : recent[0].withdrawals;

  const recentAvgWithdrawals = recent.reduce((s, d) => s + d.withdrawals, 0) / recent.length;
  const withdrawalRatio = recentAvgWithdrawals / (avgHistoricalWithdrawals || 1);

  const withdrawalAnomaly = withdrawalRatio > 1.3;
  const bankRunSignal = withdrawalRatio > 1.8;
  const unusualWithdrawalPattern = recent.every((d, i) => i === 0 || d.withdrawals > recent[i - 1].withdrawals);

  let panicScore = 0;
  if (withdrawalRatio > 1.1) panicScore += 20;
  if (withdrawalRatio > 1.3) panicScore += 20;
  if (withdrawalRatio > 1.5) panicScore += 20;
  if (withdrawalRatio > 2.0) panicScore += 20;
  if (unusualWithdrawalPattern) panicScore += 10;
  if (bankRunSignal) panicScore += 10;

  let panicLevel: "NONE" | "LOW" | "MODERATE" | "HIGH" | "EXTREME";
  if (panicScore === 0) panicLevel = "NONE";
  else if (panicScore < 20) panicLevel = "LOW";
  else if (panicScore < 40) panicLevel = "MODERATE";
  else if (panicScore < 70) panicLevel = "HIGH";
  else panicLevel = "EXTREME";

  const description = bankRunSignal
    ? `Severe withdrawal acceleration detected — ${(withdrawalRatio * 100 - 100).toFixed(0)}% above historical average. Bank-run signals present.`
    : withdrawalAnomaly
      ? `Abnormal withdrawal pattern detected — ${(withdrawalRatio * 100 - 100).toFixed(0)}% above historical average.`
      : null;

  return { panicLevel, withdrawalAnomaly, bankRunSignal, unusualWithdrawalPattern, panicScore, description };
}

// Layer 7 - Stress Simulation
export function runSimulation(
  baseData: FinancialDataPoint[],
  params: {
    withdrawalMultiplier: number;
    depositReduction?: number;
    interestRateChange?: number;
    durationDays?: number;
    contagionBanks?: number;
  }
): {
  survivalDays: number | null;
  finalBalance: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  projectedBalances: ForecastPoint[];
  impactSummary: string;
  collapseRisk: boolean;
} {
  if (baseData.length === 0) {
    return {
      survivalDays: 90, finalBalance: 100000, riskLevel: "LOW",
      projectedBalances: [], impactSummary: "No data available for simulation.", collapseRisk: false,
    };
  }

  const days = params.durationDays ?? 30;
  const wMult = params.withdrawalMultiplier ?? 1.0;
  const dReduct = params.depositReduction ?? 1.0;
  const contagionFactor = params.contagionBanks ? 1 + (params.contagionBanks * 0.05) : 1;

  const lastBalance = baseData[baseData.length - 1].cashBalance;
  const avgDeposits = baseData.reduce((s, d) => s + d.deposits, 0) / baseData.length;
  const avgWithdrawals = baseData.reduce((s, d) => s + d.withdrawals, 0) / baseData.length;

  const stressedDeposits = avgDeposits * dReduct;
  const stressedWithdrawals = avgWithdrawals * wMult * contagionFactor;
  const dailyNetFlow = stressedDeposits - stressedWithdrawals;

  const projectedBalances: ForecastPoint[] = [];
  let currentBal = lastBalance;
  let survivalDays: number | null = null;
  const today = new Date();

  for (let i = 0; i < days; i++) {
    currentBal += dailyNetFlow;
    const d = new Date(today);
    d.setDate(d.getDate() + i + 1);
    if (currentBal <= 0 && survivalDays === null) {
      survivalDays = i;
      currentBal = 0;
    }
    projectedBalances.push({
      date: d.toISOString().split("T")[0],
      predictedBalance: Math.max(0, currentBal),
      predictedNetFlow: dailyNetFlow,
      upperBound: Math.max(0, currentBal * 1.1),
      lowerBound: Math.max(0, currentBal * 0.9),
    });
  }

  const finalBalance = Math.max(0, currentBal);
  const collapseRisk = survivalDays !== null && survivalDays < days;

  const netFlowChange = ((dailyNetFlow - (avgDeposits - avgWithdrawals)) / Math.abs(avgDeposits - avgWithdrawals + 1) * 100).toFixed(1);
  const impactSummary = collapseRisk
    ? `Collapse projected at day ${survivalDays}. Stressed conditions cause ${Math.abs(Number(netFlowChange))}% worse daily cash flow.`
    : `Institution survives the ${days}-day stress period. Final balance: ${finalBalance.toLocaleString("en-US", { style: "currency", currency: "USD" })}.`;

  let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  if (collapseRisk) riskLevel = "CRITICAL";
  else if (finalBalance < lastBalance * 0.5) riskLevel = "HIGH";
  else if (finalBalance < lastBalance * 0.8) riskLevel = "MEDIUM";
  else riskLevel = "LOW";

  return { survivalDays, finalBalance, riskLevel, projectedBalances, impactSummary, collapseRisk };
}
