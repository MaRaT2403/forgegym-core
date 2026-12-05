export function hasTimedLoad(set: { weightKg: number; reps: number; durationSec?: number | null; distanceKm?: number | null }) {
  return ((set.durationSec ?? 0) > 0 || (set.distanceKm ?? 0) > 0) && (set.weightKg !== 0 || set.reps !== 1);
}
