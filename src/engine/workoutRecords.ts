export type RecordPerformance = {
  weightKg: number;
  reps: number;
  durationSec?: number | null;
  distanceKm?: number | null;
  isWarmup?: boolean;
  isSkipped?: boolean;
};
export type RecordExercise = { slug?: string; equipment: string };
type StrengthBaseline = { weightKg: number; estimated1Rm: number | null; repsByWeight: [number, number][] };
// Only comparison thresholds, never dated history, names or a premium graph dataset.
export type WorkoutRecordBaseline = {
  inferredAssistance: boolean;
  strength: StrengthBaseline | null;
  assistance: StrengthBaseline | null;
  bodyweightReps: number | null;
  durationSec: number | null;
  distanceKm: number | null;
};
export type SetRecordMetric = 'weight' | 'estimated1Rm' | 'reps' | 'duration' | 'distance';
export type SetRecordAchievement = { metric: SetRecordMetric; value: number; previousValue: number; weightKg?: number; assisted?: boolean };

export function estimatedOneRepMax(weightKg: number, reps: number) {
  return weightKg < 0 ? weightKg : weightKg * (1 + reps / 30);
}

function eligible(set: RecordPerformance) {
  return !set.isWarmup && !set.isSkipped && Number.isFinite(set.weightKg) && Number.isInteger(set.reps) && set.reps > 0
    && (set.durationSec == null || Number.isFinite(set.durationSec) && set.durationSec >= 0)
    && (set.distanceKm == null || Number.isFinite(set.distanceKm) && set.distanceKm >= 0);
}

function mode(exercise: RecordExercise, set: RecordPerformance, baseline: WorkoutRecordBaseline) {
  if ((set.distanceKm ?? 0) > 0) return 'distance';
  if ((set.durationSec ?? 0) > 0) return 'duration';
  if (set.weightKg < 0 || set.weightKg === 0 && (exercise.slug?.includes('assisted') || baseline.inferredAssistance)) return 'assistance';
  if (set.weightKg === 0) return exercise.equipment === 'bodyweight' ? 'bodyweight' : null;
  return exercise.slug?.includes('assisted') ? null : 'strength';
}

function emptyBaseline(): WorkoutRecordBaseline {
  return { inferredAssistance: false, strength: null, assistance: null, bodyweightReps: null, durationSec: null, distanceKm: null };
}

function advance(exercise: RecordExercise, baseline: WorkoutRecordBaseline, set: RecordPerformance, repsCache?: { strength: Map<number, number>; assistance: Map<number, number> }) {
  if (!eligible(set)) return;
  const kind = mode(exercise, set, baseline);
  if (kind === 'strength' || kind === 'assistance') {
    const prior = baseline[kind];
    const reps = repsCache?.[kind] ?? new Map(prior?.repsByWeight ?? []);
    reps.set(set.weightKg, Math.max(reps.get(set.weightKg) ?? 0, set.reps));
    baseline[kind] = { weightKg: Math.max(prior?.weightKg ?? -Infinity, set.weightKg), estimated1Rm: kind === 'strength' ? Math.max(prior?.estimated1Rm ?? 0, estimatedOneRepMax(set.weightKg, set.reps)) : null, repsByWeight: repsCache ? [] : [...reps].sort(([a], [b]) => a - b) };
  } else if (kind === 'bodyweight') baseline.bodyweightReps = Math.max(baseline.bodyweightReps ?? 0, set.reps);
  else if (kind === 'duration') baseline.durationSec = Math.max(baseline.durationSec ?? 0, set.durationSec!);
  else if (kind === 'distance') baseline.distanceKm = Math.max(baseline.distanceKm ?? 0, set.distanceKm!);
}

export function workoutRecordBaseline(exercise: RecordExercise, history: RecordPerformance[]): WorkoutRecordBaseline {
  const baseline = emptyBaseline();
  const weighted = history.filter(set => eligible(set) && !(set.durationSec! > 0) && !(set.distanceKm! > 0));
  baseline.inferredAssistance = Boolean(exercise.slug?.includes('assisted')) || weighted.some(set => set.weightKg < 0) && weighted.every(set => set.weightKg <= 0);
  const repsCache = { strength: new Map<number, number>(), assistance: new Map<number, number>() };
  for (const set of history) advance(exercise, baseline, set, repsCache);
  for (const kind of ['strength', 'assistance'] as const) if (baseline[kind]) baseline[kind]!.repsByWeight = [...repsCache[kind]].sort(([a], [b]) => a - b);
  return baseline;
}

export function setRecordAchievements(exercise: RecordExercise, set: RecordPerformance, baseline: WorkoutRecordBaseline): SetRecordAchievement[] {
  if (!eligible(set)) return [];
  const kind = mode(exercise, set, baseline), records: SetRecordAchievement[] = [];
  const improve = (metric: SetRecordMetric, value: number, previousValue: number | null | undefined, extra: Partial<SetRecordAchievement> = {}) => {
    if (previousValue != null && Number.isFinite(value) && Number.isFinite(previousValue) && value > previousValue) records.push({ metric, value, previousValue, ...extra });
  };
  if (kind === 'strength' || kind === 'assistance') {
    const previous = baseline[kind];
    if (!previous) return [];
    const assisted = kind === 'assistance';
    improve('weight', set.weightKg, previous.weightKg, { assisted });
    if (!assisted) improve('estimated1Rm', estimatedOneRepMax(set.weightKg, set.reps), previous.estimated1Rm);
    // More reps at greater assistance is not a PR over the least-help performance.
    if (!assisted || set.weightKg === previous.weightKg) improve('reps', set.reps, new Map(previous.repsByWeight).get(set.weightKg), { weightKg: set.weightKg, assisted });
  } else if (kind === 'bodyweight') improve('reps', set.reps, baseline.bodyweightReps);
  else if (kind === 'duration') improve('duration', set.durationSec!, baseline.durationSec);
  else if (kind === 'distance') improve('distance', set.distanceKm!, baseline.distanceKm);
  return records;
}

// Do not turn a first-ever session into PRs by comparing its second set with its first.
export function workoutSetRecords<T extends RecordPerformance & { id: string }>(exercise: RecordExercise, sets: T[], history: WorkoutRecordBaseline): Map<string, SetRecordAchievement[]> {
  const baseline: WorkoutRecordBaseline = { ...history, strength: history.strength && { ...history.strength }, assistance: history.assistance && { ...history.assistance } };
  const records = new Map<string, SetRecordAchievement[]>();
  for (const set of sets) {
    const kind = mode(exercise, set, baseline);
    const hadHistory = kind === 'strength' || kind === 'assistance' ? history[kind] !== null : kind === 'bodyweight' ? history.bodyweightReps !== null : kind === 'duration' ? history.durationSec !== null : kind === 'distance' ? history.distanceKm !== null : false;
    const achievements = hadHistory ? setRecordAchievements(exercise, set, baseline) : [];
    if (achievements.length) records.set(set.id, achievements);
    advance(exercise, baseline, set);
  }
  return records;
}
