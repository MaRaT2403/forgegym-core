type SearchableExercise = { nameRu: string; nameEn: string; searchAliases?: string[]; equipment?: string; muscleGroup?: string; catalogFamily?: { kind: string; nameRu?: string; nameEn?: string } | null };

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replaceAll("ё", "е").replace(/[-–—]/g, " ");
}

const equipmentTerms: Record<string, string> = { barbell: 'штанга barbell', dumbbell: 'гантель dumbbell dumbbells', machine: 'тренажер machine', bodyweight: 'свой вес bodyweight' };
// A muscle group finds its exercises («пресс» → crunches, leg raises, planks), ranked after a match in the name itself.
const groupTerms: Record<string, string> = { chest: 'грудь грудные chest', back: 'спина широчайшие back lats', legs: 'ноги ягодицы legs glutes', shoulders: 'плечи дельты shoulders delts', arms: 'руки arms', core: 'пресс кор core abs' };
// Gym slang and common misspellings people type on a phone, rewritten to catalogue words.
const slang: Array<[RegExp, string]> = [
  [/(^|\s)армейск\p{L}*/gu, '$1жим стоя'], [/(^|\s)разводк\p{L}*/gu, '$1разведение'], [/(^|\s)(икры|икр|икроножн\p{L}*)(?=\s|$)/gu, '$1носки'],
  [/(^|\s)бицух\p{L}*/gu, '$1бицепс'], [/(^|\s)трицух\p{L}*/gu, '$1трицепс'], [/(^|\s)турник\p{L}*/gu, '$1подтягивания'], [/(^|\s)хаккен\p{L}*/gu, '$1гакк'],
  [/(^|\s)присяд\p{L}*/gu, '$1присед'], [/(^|\s)становух\p{L}*/gu, '$1становая']
];
function rewrite(query: string) { return slang.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), normalize(query)); }
const stopWords = new Set(['со', 'на', 'с', 'в', 'к']);
function words(value: string) {
  return normalize(value).split(/[^\p{L}\p{N}]+/u).filter(word => word && !stopWords.has(word)).map(word => {
    if (!/^[а-я]{4,}$/.test(word)) return word;
    const stem = word.replace(/(ами|ями|ого|ему|ому|ой|ый|ий|ая|яя|ое|ее|ов|ев|ей|ах|ях|ом|ем|ам|ям|а|я|ы|и|у|ю|е|о|ь)$/, '');
    return stem.length >= 3 ? stem : word;
  });
}

export function exerciseSearchRank(exercise: SearchableExercise, query: string): number {
  const needles = words(rewrite(query));
  if (!needles.length) return 0;
  const equipment = words(equipmentTerms[exercise.equipment ?? ''] ?? ''), group = words(groupTerms[exercise.muscleGroup ?? ''] ?? '');
  const names = [exercise.nameRu, exercise.nameEn, ...(exercise.searchAliases ?? [])];
  let best = Infinity;
  for (const [index, name] of names.entries()) {
    const tokens = words(name), available = [...tokens, ...equipment];
    if (!needles.every(needle => available.some(token => token.startsWith(needle)))) continue;
    const extra = tokens.filter(token => !needles.some(needle => token.startsWith(needle))).length;
    best = Math.min(best, extra + (index > 1 ? .25 : 0) + (exercise.catalogFamily && exercise.catalogFamily.kind !== 'base' ? .1 : 0));
  }
  // Keep mixed-language queries usable, below a match within one name; a muscle-group word counts only here.
  const combined = [...names.flatMap(words), ...equipment, ...group];
  if (!Number.isFinite(best) && needles.every(needle => combined.some(token => token.startsWith(needle)))) {
    best = 10 + combined.filter(token => !needles.some(needle => token.startsWith(needle))).length;
  }
  // A specific movement's variants precede a different movement sharing its words.
  const familyNames = [exercise.catalogFamily?.nameRu, exercise.catalogFamily?.nameEn].filter((name): name is string => Boolean(name));
  if (Number.isFinite(best) && needles.length >= 2 && familyNames.length) {
    const extra = familyNames.map(name => {
      const tokens = words(name);
      return needles.every(needle => [...tokens, ...equipment].some(token => token.startsWith(needle)))
        ? tokens.filter(token => !needles.some(needle => token.startsWith(needle))).length : Infinity;
    });
    const familyExtra = Math.min(...extra);
    if (Number.isFinite(familyExtra)) best += familyExtra * 4;
  }
  return best;
}

export function matchesExerciseSearch(exercise: SearchableExercise, query: string): boolean {
  return Number.isFinite(exerciseSearchRank(exercise, query));
}
