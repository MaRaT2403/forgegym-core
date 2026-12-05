import { muscleDetails } from './muscleDetails.js';

// How much each precise muscle worked in a workout. Each working set counts for the exercise's muscles with a weight by
// their order (main mover first). An exercise without precise muscles spreads a smaller share over its whole group.
type LoadBlock = {
  isSkipped?: boolean;
  exercise?: { muscleGroup: string; targetMuscles?: string | null } | null;
  sets: ReadonlyArray<{ isSkipped?: boolean; isWarmup?: boolean }>;
};
export type MuscleLoad = { code: string; load: number; share: number; level: 'high' | 'medium' | 'low' };

const orderWeights = [1, .6, .4, .3];
const groupShare = .5;

export function workoutMuscleLoad(blocks: readonly LoadBlock[]): MuscleLoad[] {
  const totals = new Map<string, number>();
  for (const block of blocks) {
    if (block.isSkipped || !block.exercise) continue;
    const sets = block.sets.filter(set => !set.isSkipped && !set.isWarmup).length;
    if (!sets) continue;
    const precise = (block.exercise.targetMuscles ?? '').split(',').map(code => code.trim()).filter(Boolean);
    const weighted: Array<[string, number]> = precise.length
      ? precise.map((code, index) => [code, orderWeights[Math.min(index, orderWeights.length - 1)]])
      : (muscleDetails[block.exercise.muscleGroup] ?? []).map(([code]) => [code, groupShare]);
    for (const [code, weight] of weighted) totals.set(code, (totals.get(code) ?? 0) + sets * weight);
  }
  const max = Math.max(0, ...totals.values());
  if (!max) return [];
  return [...totals.entries()]
    .map(([code, load]) => { const share = load / max; return { code, load: Math.round(load * 10) / 10, share, level: share >= .66 ? 'high' as const : share >= .33 ? 'medium' as const : 'low' as const }; })
    .sort((a, b) => b.load - a.load || a.code.localeCompare(b.code));
}
