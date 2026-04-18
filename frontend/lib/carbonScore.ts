import { SCORE_BANDS } from '@/lib/emissionFactors';

const GLOBAL_AVG_DAILY_EMISSION = 13.7;

export function calculateCarbonScore(dailyEmission: number) {
  const score = Math.max(0, Math.round(100 - (dailyEmission / GLOBAL_AVG_DAILY_EMISSION) * 50));
  const band = SCORE_BANDS.find((item) => score >= item.min) ?? SCORE_BANDS[SCORE_BANDS.length - 1];
  return { score, band };
}

export function calculateTargetProgress(totalMonthEmission: number, baselineMonthEmission: number, targetReduction: number) {
  const target = baselineMonthEmission * (1 - targetReduction / 100);
  const progress = target <= 0 ? 100 : Math.max(0, Math.min(100, ((target - totalMonthEmission) / target) * 100 + 100));
  return { target, progress: Math.min(100, Math.round(progress)) };
}

