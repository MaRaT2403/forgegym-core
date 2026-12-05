import { weightFromKg, weightToKg, type WeightUnit } from './weightUnits.js';
import type { ExerciseReferenceSet } from './types.js';

// Barbell warm-up ramp before the first working weight: empty bar ×10, then about 50% ×5, 70% ×3 and 85% ×1,
// rounded down to what plates can make (2.5 kg / 5 lb steps over the bar). Nothing at or above 95% of the work weight.
const ramp = [[0, 10], [.5, 5], [.7, 3], [.85, 1]] as const;
export const WARMUP_REST_SEC = 60;

export function barbellWarmup(workKg: number, unit: WeightUnit): ExerciseReferenceSet[] {
  const bar = unit === 'lb' ? 45 : 20, step = unit === 'lb' ? 5 : 2.5, work = weightFromKg(workKg, unit);
  if (!Number.isFinite(work) || work < bar * 2) return [];
  const loads: number[] = [];
  for (const [fraction] of ramp) {
    const raw = fraction === 0 ? bar : bar + Math.floor((work * fraction - bar) / step) * step;
    const load = Math.round(raw * 1000) / 1000;
    if (load >= bar && load < work * .95 && !loads.includes(load)) loads.push(load);
  }
  return loads.map(load => {
    const reps = ramp.find(([fraction]) => fraction === 0 ? load === bar : bar + Math.floor((work * fraction - bar) / step) * step === load)?.[1] ?? 3;
    return { weightKg: Number(weightToKg(load, unit).toFixed(6)), reps, multiplier: 1, restSec: WARMUP_REST_SEC, distanceKm: null, durationSec: null, isWarmup: true, isDropSet: false };
  });
}
