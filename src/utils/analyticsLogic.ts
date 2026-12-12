import { Employment, PayrollRun } from '../types/prd';

export const FX_RATES_TO_USD = {
  NGN: 1 / 1600,
  KES: 1 / 129,
  GHS: 1 / 15.2,
  GBP: 1.27,
  USD: 1,
} as const;

export const NGN_PER_USD = 1600;

export interface MonthlyPayrollTrendPoint {
  period: string;
  shortPeriod: string;
  grossNgn: number;
  netNgn: number;
  deductionsNgn: number;
  headcount: number;
  grossUsd: number;
  netUsd: number;
}

export interface CrossBorderDistributionPoint {
  corridor: string;
  country: string;
  currency: 'NGN' | 'KES' | 'GHS' | 'GBP' | 'USD';
  headcount: number;
  monthlyNgn: number;
  monthlyUsd: number;
  sharePct: number;
  localEstimateLabel: string;
  fill: string;
}

export interface EmployerPayrollAnalytics {
  monthlyTrend: MonthlyPayrollTrendPoint[];
  crossBorderDistribution: CrossBorderDistributionPoint[];
  totalMonthlyNgn: number;
  totalMonthlyUsd: number;
  corridorsCount: number;
  nonNgnSharePct: number;
  ytdSettledNgn: number;
}

const CORRIDOR_COLORS: Record<string, string> = {
  Nigeria: '#1E4D3B',
  Kenya: '#356E57',
  Ghana: '#9CA64F',
  'United Kingdom': '#081611',
  Remote: '#5D8C78',
};

const LOCAL_UNIT_PER_NGN: Record<'NGN' | 'KES' | 'GHS' | 'GBP' | 'USD', { symbol: string; factor: number }> = {
  NGN: { symbol: '₦', factor: 1 },
  KES: { symbol: 'KSh ', factor: 129 / 1600 },
  GHS: { symbol: 'GH₵', factor: 15.2 / 1600 },
  GBP: { symbol: '£', factor: 1 / (1600 * 1.27) },
  USD: { symbol: '$', factor: 1 / 1600 },
};

function shortMonthLabel(period: string): string {
  const parts = period.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0].slice(0, 3)} '${parts[1].slice(-2)}`;
  }
  return period.slice(0, 6);
}

function formatLocalEquivalent(ngnAmount: number, currency: 'NGN' | 'KES' | 'GHS' | 'GBP' | 'USD'): string {
  const meta = LOCAL_UNIT_PER_NGN[currency];
  const converted = Math.round(ngnAmount * meta.factor);
  return `${meta.symbol}${converted.toLocaleString('en-US')}`;
}

export function buildEmployerPayrollAnalytics(input: {
  employments: Employment[];
  payrollRuns: PayrollRun[];
}): EmployerPayrollAnalytics {
  const activeTeam = input.employments.filter((e) => !e.endDate);

  // Build sorted monthly trend from payrollRuns (ordered chronologically by createdAt)
  const sortedRuns = input.payrollRuns
    .slice()
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const monthlyTrend: MonthlyPayrollTrendPoint[] = sortedRuns.map((run) => {
    const grossNgn = run.items.reduce((sum, item) => sum + item.amountNgn + item.bonusNgn, 0);
    const deductionsNgn = run.items.reduce((sum, item) => sum + item.deductionNgn, 0);
    const netNgn = Math.max(0, grossNgn - deductionsNgn);
    return {
      period: run.period,
      shortPeriod: shortMonthLabel(run.period),
      grossNgn,
      netNgn,
      deductionsNgn,
      headcount: run.items.length,
      grossUsd: Math.round(grossNgn / NGN_PER_USD),
      netUsd: Math.round(netNgn / NGN_PER_USD),
    };
  });

  // Aggregate cross-border salary distribution from active employments
  const buckets = new Map<
    string,
    {
      country: string;
      currency: 'NGN' | 'KES' | 'GHS' | 'GBP' | 'USD';
      headcount: number;
      monthlyNgn: number;
    }
  >();

  for (const emp of activeTeam) {
    const country = emp.country ?? 'Nigeria';
    const currency = emp.currency ?? 'NGN';
    const key = `${country}::${currency}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.headcount += 1;
      existing.monthlyNgn += emp.salaryNgn;
    } else {
      buckets.set(key, {
        country,
        currency,
        headcount: 1,
        monthlyNgn: emp.salaryNgn,
      });
    }
  }

  const totalMonthlyNgn = activeTeam.reduce((sum, e) => sum + e.salaryNgn, 0);
  const crossBorderDistribution: CrossBorderDistributionPoint[] = Array.from(buckets.values())
    .sort((a, b) => b.monthlyNgn - a.monthlyNgn)
    .map((b) => ({
      corridor: `${b.country} (${b.currency})`,
      country: b.country,
      currency: b.currency,
      headcount: b.headcount,
      monthlyNgn: b.monthlyNgn,
      monthlyUsd: Math.round(b.monthlyNgn / NGN_PER_USD),
      sharePct: totalMonthlyNgn > 0 ? Math.round((b.monthlyNgn / totalMonthlyNgn) * 100) : 0,
      localEstimateLabel: formatLocalEquivalent(b.monthlyNgn, b.currency),
      fill: CORRIDOR_COLORS[b.country] ?? '#4B5753',
    }));

  const nonNgnTotal = crossBorderDistribution
    .filter((d) => d.currency !== 'NGN')
    .reduce((sum, d) => sum + d.monthlyNgn, 0);

  const ytdSettledNgn = monthlyTrend.reduce((sum, m) => sum + m.grossNgn, 0);

  return {
    monthlyTrend,
    crossBorderDistribution,
    totalMonthlyNgn,
    totalMonthlyUsd: Math.round(totalMonthlyNgn / NGN_PER_USD),
    corridorsCount: crossBorderDistribution.length,
    nonNgnSharePct: totalMonthlyNgn > 0 ? Math.round((nonNgnTotal / totalMonthlyNgn) * 100) : 0,
    ytdSettledNgn,
  };
}
