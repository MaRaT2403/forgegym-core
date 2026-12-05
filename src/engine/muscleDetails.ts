// Precise muscles inside each broad group. Optional on an exercise (stored as comma-separated codes in
// Exercise.targetMuscles); a future feature reads them, so codes are stable identifiers — labels may change, codes may not.
export const muscleDetails: Readonly<Record<string, ReadonlyArray<readonly [code: string, ru: string, en: string]>>> = {
  chest: [['chest-upper', 'Верх груди', 'Upper chest'], ['chest-middle', 'Середина груди', 'Mid chest'], ['chest-lower', 'Низ груди', 'Lower chest']],
  back: [['lats', 'Широчайшие', 'Lats'], ['traps', 'Трапеция', 'Traps'], ['rhomboids', 'Ромбовидные', 'Rhomboids'], ['lower-back', 'Разгибатели спины', 'Lower back']],
  legs: [['quads', 'Квадрицепс', 'Quads'], ['hamstrings', 'Бицепс бедра', 'Hamstrings'], ['glutes', 'Ягодицы', 'Glutes'], ['adductors', 'Приводящие', 'Adductors'], ['calves', 'Икры', 'Calves']],
  shoulders: [['front-delts', 'Передняя дельта', 'Front delts'], ['side-delts', 'Средняя дельта', 'Side delts'], ['rear-delts', 'Задняя дельта', 'Rear delts']],
  arms: [['biceps', 'Бицепс', 'Biceps'], ['triceps', 'Трицепс', 'Triceps'], ['forearms', 'Предплечья', 'Forearms']],
  core: [['abs', 'Прямая мышца живота', 'Abs'], ['obliques', 'Косые', 'Obliques']]
};

/** Keeps only known codes of the given group, in the reference order, without duplicates. */
export function normalizeTargetMuscles(group: string, codes: readonly string[] | null | undefined): string[] {
  const allowed = muscleDetails[group] ?? [];
  const wanted = new Set(codes ?? []);
  return allowed.map(([code]) => code).filter(code => wanted.has(code));
}

export function parseTargetMuscles(value: string | null | undefined): string[] {
  return value ? value.split(',').map(code => code.trim()).filter(Boolean) : [];
}

export function targetMuscleLabel(code: string, locale: 'ru' | 'en') {
  for (const rows of Object.values(muscleDetails)) for (const [id, ru, en] of rows) if (id === code) return locale === 'ru' ? ru : en;
  return code;
}
