// Precise working muscles of every public catalogue exercise, main mover first. Unlike an own exercise (where the
// choice is limited to its group), a catalogue row may name muscles of another group when that is what actually works:
// shrugs (shoulders) → traps, deadlift (back) → lower back, glutes, hamstrings, close-grip bench (arms) → triceps, chest.
// Rules match a slug family; variants listed in `variants` override their family. Codes come from `muscleDetails`.
const families: ReadonlyArray<readonly [prefix: string, codes: string]> = [
  // Arms
  ['barbell-curl', 'biceps'], ['dumbbell-curl', 'biceps'], ['cable-curl', 'biceps'], ['preacher-curl', 'biceps'],
  ['hammer-curl', 'biceps,forearms'], ['wrist-curl', 'forearms'],
  ['bench-dip', 'triceps'], ['triceps-dip', 'triceps,chest-lower'], ['close-grip-bench', 'triceps,chest-middle'],
  ['overhead-triceps-extension', 'triceps'], ['skull-crusher', 'triceps'], ['triceps-kickback', 'triceps'], ['triceps-pushdown', 'triceps'],
  // Back
  ['back-extension', 'lower-back,glutes,hamstrings'],
  ['barbell-row', 'lats,rhomboids,traps'], ['dumbbell-row', 'lats,rhomboids,traps'], ['machine-row', 'lats,rhomboids,traps'],
  ['seated-cable-row', 'lats,rhomboids,traps'], ['t-bar-row', 'lats,rhomboids,traps'], ['inverted-row', 'lats,rhomboids,biceps'],
  ['deadlift', 'lower-back,glutes,hamstrings'], ['good-morning', 'hamstrings,lower-back,glutes'],
  ['lat-pulldown', 'lats,biceps'], ['pull-up', 'lats,biceps'], ['straight-arm-pulldown', 'lats'],
  ['pullover', 'lats,chest-middle'], ['rowing-machine', 'lats,rhomboids,quads'],
  // Chest
  ['bench-press', 'chest-middle,triceps,front-delts'], ['decline-bench-press', 'chest-lower,triceps'],
  ['incline-bench-press', 'chest-upper,front-delts,triceps'], ['dumbbell-bench-press', 'chest-middle,triceps,front-delts'],
  ['incline-dumbbell-press', 'chest-upper,front-delts,triceps'], ['chest-press-machine', 'chest-middle,triceps'],
  ['cable-fly', 'chest-middle'], ['dumbbell-fly', 'chest-middle'], ['pec-deck', 'chest-middle'], ['trx-fly', 'chest-middle'],
  ['chest-dip', 'chest-lower,triceps,front-delts'], ['push-up', 'chest-middle,triceps,front-delts'],
  // Core
  ['ab-wheel', 'abs'], ['crunch', 'abs'], ['dead-bug', 'abs'], ['leg-raise', 'abs'], ['mountain-climber', 'abs'],
  ['pallof-press', 'obliques'], ['plank', 'abs'], ['russian-twist', 'obliques'], ['side-bend', 'obliques'], ['woodchop', 'obliques'],
  // Legs
  ['calf-raise', 'calves'], ['front-squat', 'quads,glutes'], ['goblet-squat', 'quads,glutes'], ['hack-squat', 'quads,glutes'],
  ['squat', 'quads,glutes'], ['split-squat', 'quads,glutes'], ['lunge', 'quads,glutes'], ['step-up', 'quads,glutes'],
  ['leg-press', 'quads,glutes'], ['leg-extension', 'quads'], ['leg-curl', 'hamstrings'],
  ['romanian-deadlift', 'hamstrings,glutes,lower-back'], ['stiff-leg-deadlift', 'hamstrings,lower-back,glutes'],
  ['hip-thrust', 'glutes,hamstrings'], ['glute-kickback', 'glutes'], ['hip-abduction', 'glutes'], ['hip-adduction', 'adductors'],
  ['kettlebell-swing', 'glutes,hamstrings,lower-back'],
  ['running', 'quads,hamstrings,calves'], ['treadmill-run', 'quads,hamstrings,calves'], ['treadmill-walk', 'quads,calves'],
  ['stationary-bike', 'quads,glutes'], ['elliptical', 'quads,glutes'], ['stair-climber', 'glutes,quads'], ['jump-rope', 'calves'],
  // Shoulders
  ['overhead-press', 'front-delts,side-delts,triceps'], ['dumbbell-shoulder-press', 'front-delts,side-delts,triceps'],
  ['seated-dumbbell-press', 'front-delts,side-delts,triceps'],
  ['front-raise', 'front-delts'], ['lateral-raise', 'side-delts'], ['reverse-fly', 'rear-delts,rhomboids'],
  ['face-pull', 'rear-delts,traps'], ['shrug', 'traps'], ['upright-row', 'side-delts,traps']
];

const variants: Readonly<Record<string, string>> = {
  // Arms
  'barbell-curl-reverse': 'forearms,biceps', 'close-grip-bench-floor': 'triceps,chest-middle',
  // Back
  'back-extension-reverse': 'glutes,hamstrings,lower-back',
  'barbell-row-wide': 'rhomboids,traps,rear-delts', 'dumbbell-row-elbows-out': 'rhomboids,rear-delts,traps',
  'seated-cable-row-wide': 'rhomboids,traps,rear-delts', 't-bar-row-wide': 'rhomboids,traps,rear-delts',
  'barbell-row-underhand': 'lats,rhomboids,biceps', 'seated-cable-row-underhand': 'lats,rhomboids,biceps',
  'deadlift-sumo': 'glutes,quads,adductors,lower-back', 'deadlift-trap-bar': 'quads,glutes,lower-back',
  'deadlift-rack': 'lower-back,traps,glutes', 'deadlift-dumbbell': 'glutes,hamstrings,lower-back',
  'pull-up-wide': 'lats,rhomboids', 'lat-pulldown-wide': 'lats,rhomboids',
  'pullover-cable': 'lats', 'pullover-machine': 'lats', 'pullover-straight-arm': 'lats',
  // Chest
  'bench-press-close-grip': 'triceps,chest-middle,front-delts', 'bench-press-wide-grip': 'chest-middle,front-delts',
  'incline-bench-press-high': 'front-delts,chest-upper,triceps', 'incline-bench-press-low': 'chest-upper,chest-middle,triceps',
  'chest-press-machine-incline': 'chest-upper,front-delts,triceps', 'chest-press-machine-decline': 'chest-lower,triceps',
  'cable-fly-high-to-low': 'chest-lower,chest-middle', 'cable-fly-low-to-high': 'chest-upper,front-delts',
  'dumbbell-fly-decline': 'chest-lower', 'dumbbell-fly-incline': 'chest-upper', 'trx-fly-incline': 'chest-upper,chest-middle',
  'push-up-decline': 'chest-upper,front-delts,triceps', 'push-up-incline': 'chest-lower,triceps',
  'push-up-diamond': 'triceps,chest-middle', 'push-up-wide': 'chest-middle,front-delts',
  // Core
  'crunch-bicycle': 'obliques,abs', 'mountain-climber-cross-body': 'obliques,abs',
  'plank-side': 'obliques,abs', 'plank-reverse': 'lower-back,glutes', 'plank-shoulder-tap': 'abs,obliques',
  // Legs
  'goblet-squat-sumo': 'adductors,glutes,quads', 'hack-squat-wide': 'quads,adductors,glutes', 'squat-wide': 'adductors,glutes,quads',
  'squat-low-bar': 'glutes,hamstrings,quads', 'squat-box': 'glutes,quads,hamstrings',
  'leg-press-high-feet': 'glutes,hamstrings,quads', 'leg-press-wide': 'adductors,glutes,quads', 'leg-press-low-feet': 'quads',
  'leg-press-narrow': 'quads', 'lunge-reverse': 'glutes,quads', 'lunge-deficit': 'glutes,quads,hamstrings',
  'split-squat-front-foot-raised': 'glutes,quads', 'step-up-high': 'glutes,quads', 'step-up-lateral': 'glutes,quads,adductors',
  'treadmill-run-incline': 'glutes,calves,hamstrings',
  // Shoulders
  'dumbbell-shoulder-press-arnold': 'front-delts,side-delts', 'overhead-press-single-arm-landmine': 'front-delts,chest-upper,triceps',
  'overhead-press-push-press': 'front-delts,triceps,quads', 'upright-row-wide': 'side-delts,traps', 'face-pull-band': 'rear-delts,rhomboids'
};

const byLength = [...families].sort((a, b) => b[0].length - a[0].length);

/** Comma-separated codes for a catalogue slug, or null when the slug is unknown. */
export function catalogueTargetMuscles(slug: string): string | null {
  if (variants[slug]) return variants[slug];
  const family = byLength.find(([prefix]) => slug === prefix || slug.startsWith(prefix + '-'));
  return family ? family[1] : null;
}
