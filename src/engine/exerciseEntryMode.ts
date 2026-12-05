import type { Exercise } from './types.js';

// Entry defaults only, not technique or statistical classification. Never infer by name: a rule matches the public
// catalogue row by slug, classification and one of its known name pairs (current or before a catalogue rename).
type Rule = { slug: string; muscleGroup: string; equipment: string; names: ReadonlyArray<readonly [string, string]>; mode: 'duration' | 'distance' };
const rules: readonly Rule[] = [
  { slug: 'plank', muscleGroup: 'core', equipment: 'bodyweight', names: [['Планка', 'Plank']], mode: 'duration' },
  { slug: 'plank-side', muscleGroup: 'core', equipment: 'bodyweight', names: [['Планка боковая', 'Side Plank'], ['Боковая планка', 'Side plank']], mode: 'duration' },
  { slug: 'treadmill-walk', muscleGroup: 'legs', equipment: 'machine', names: [['Ходьба на беговой дорожке', 'Treadmill walking']], mode: 'distance' },
  { slug: 'treadmill-run', muscleGroup: 'legs', equipment: 'machine', names: [['Бег на беговой дорожке', 'Treadmill running']], mode: 'distance' },
  { slug: 'treadmill-run-incline', muscleGroup: 'legs', equipment: 'machine', names: [['Бег на беговой дорожке в гору', 'Incline treadmill running']], mode: 'distance' },
  { slug: 'running', muscleGroup: 'legs', equipment: 'bodyweight', names: [['Бег', 'Running']], mode: 'distance' },
  { slug: 'stationary-bike', muscleGroup: 'legs', equipment: 'machine', names: [['Велотренажер', 'Stationary bike']], mode: 'distance' },
  { slug: 'elliptical', muscleGroup: 'legs', equipment: 'machine', names: [['Эллипсоид', 'Elliptical trainer']], mode: 'distance' },
  { slug: 'rowing-machine', muscleGroup: 'back', equipment: 'machine', names: [['Гребной тренажер', 'Rowing machine']], mode: 'distance' },
  { slug: 'stair-climber', muscleGroup: 'legs', equipment: 'machine', names: [['Степпер', 'Stair climber']], mode: 'duration' },
  { slug: 'jump-rope', muscleGroup: 'legs', equipment: 'other', names: [['Скакалка', 'Jump rope']], mode: 'duration' }
];

export function exerciseDefaultEntryMode(exercise: Exercise): 'strength' | 'duration' | 'distance' {
  // Own exercises carry their recording type in `equipment`, chosen when the exercise is created.
  if (exercise.createdById) return exercise.equipment === 'timed' ? 'duration' : exercise.equipment === 'cardio' ? 'distance' : 'strength';
  const rule = rules.find(item => item.slug === exercise.slug && item.muscleGroup === exercise.muscleGroup && item.equipment === exercise.equipment && item.names.some(([ru, en]) => ru === exercise.nameRu && en === exercise.nameEn));
  return rule?.mode ?? 'strength';
}
