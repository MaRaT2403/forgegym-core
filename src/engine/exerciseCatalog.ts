import { exerciseNameCorrections, exerciseSearchAliases } from "./exerciseNameCorrections.js";
import type { Exercise, ExerciseCatalogFamily } from "./types.js";

export type ExerciseCatalogEntry = {
  catalogFamily: ExerciseCatalogFamily;
  slug: string;
  nameRu: string;
  nameEn: string;
  muscleGroup: "chest" | "back" | "legs" | "shoulders" | "arms" | "core";
  equipment: "barbell" | "dumbbell" | "machine" | "bodyweight" | "other";
};

type Variant = readonly [slug: string, ru: string, en: string, equipment?: ExerciseCatalogEntry["equipment"]];
type Names = { nameRu: string; nameEn: string };

// Name review 2026-10-14. English variants used to keep the family's capital mid-phrase ("Close-grip Bench press");
// proper names keep theirs. Every changed name records the exact previous one, so existing diaries are renamed once,
// by slug and exact previous names only, and personal or edited exercises are never touched.
const properFamilies = new Set(["romanian-deadlift", "russian-twist", "pallof-press", "t-bar-row", "trx-fly"]);
const familyRuRenames: Record<string, string> = { "incline-dumbbell-press": "Жим гантелей на наклонной" };
const variantRenames: Record<string, Partial<Names>> = {
  "barbell-row-pendlay": { nameRu: "Тяга Пендли", nameEn: "Pendlay row" },
  "barbell-row-landmine": { nameRu: "Тяга в лэндмайне", nameEn: "Landmine row" },
  "dumbbell-shoulder-press-arnold": { nameRu: "Жим Арнольда", nameEn: "Arnold press" },
  "overhead-press-single-arm-landmine": { nameRu: "Жим одной рукой в лэндмайне", nameEn: "Single-arm landmine press" },
  "push-up-explosive": { nameRu: "Взрывные отжимания", nameEn: "Explosive push-up" },
  "split-squat-bulgarian": { nameRu: "Болгарские сплит-приседания", nameEn: "Bulgarian split squat" },
  "front-squat-zombie": { nameRu: "Фронтальные приседания без хвата (зомби)", nameEn: "Zombie front squat" },
  "lateral-raise-partial": { nameRu: "Подъем рук в стороны с частичной амплитудой", nameEn: "Partial lateral raise" },
  "dumbbell-curl-concentration": { nameRu: "Концентрированный подъем гантели на бицепс", nameEn: "Concentration curl" },
  "dumbbell-curl-spider": { nameRu: "Паучьи сгибания с гантелями", nameEn: "Spider curl" },
  "barbell-curl-strict": { nameRu: "Строгий подъем штанги на бицепс", nameEn: "Strict barbell curl" },
  "ab-wheel-incline": { nameRu: "Ролик для пресса на наклонной поверхности", nameEn: "Incline ab wheel rollout" },
  "crunch-bicycle": { nameRu: "Велосипед (скручивания)", nameEn: "Bicycle crunch" },
  "mountain-climber-slow": { nameRu: "Альпинист в медленном темпе" },
  "machine-row-high": { nameRu: "Верхняя тяга в тренажере" },
  "machine-row-low": { nameRu: "Нижняя тяга в тренажере" },
  "plank-side": { nameRu: "Боковая планка" },
  "plank-reverse": { nameRu: "Обратная планка" },
  "back-extension-reverse": { nameRu: "Обратная гиперэкстензия" },
  "crunch-reverse": { nameRu: "Обратные скручивания" },
  "pull-up-chin": { nameEn: "Chin-up" },
  "leg-raise-captains-chair": { nameEn: "Captain's chair leg raise" },
  "crunch-ball": { nameEn: "Stability ball crunch" },
  "leg-extension-drop": { nameEn: "Leg extension drop set" },
  "calf-raise-leg-press": { nameEn: "Calf raise on leg press" },
  "side-bend-back-extension": { nameEn: "Side bend on back extension bench" }
};
const legacyNames = new Map<string, Names>();
// Families first published after the review never had the old naming, so they need no rename records.
const addedFamilies = new Set(["stiff-leg-deadlift", "good-morning", "kettlebell-swing", "inverted-row", "triceps-dip", "triceps-kickback", "seated-dumbbell-press", "treadmill-run", "running", "stationary-bike", "elliptical", "rowing-machine", "stair-climber", "jump-rope"]);

function family(
  slug: string,
  nameRu: string,
  nameEn: string,
  muscleGroup: ExerciseCatalogEntry["muscleGroup"],
  equipment: ExerciseCatalogEntry["equipment"],
  variants: readonly Variant[]
): ExerciseCatalogEntry[] {
  const legacyRu = familyRuRenames[slug] ?? nameRu, joinedEn = properFamilies.has(slug) ? nameEn : nameEn.charAt(0).toLowerCase() + nameEn.slice(1);
  return variants.map(([suffix, ru, en, variantEquipment], index) => {
    const variantSlug = index === 0 ? slug : `${slug}-${suffix}`;
    const legacy = { nameRu: index === 0 ? legacyRu : `${legacyRu} ${ru}`, nameEn: index === 0 ? nameEn : `${en} ${nameEn}` };
    const current = { nameRu: index === 0 ? nameRu : `${nameRu} ${ru}`, nameEn: index === 0 ? nameEn : `${en} ${joinedEn}`, ...variantRenames[variantSlug] };
    if (!addedFamilies.has(slug) && (current.nameRu !== legacy.nameRu || current.nameEn !== legacy.nameEn)) legacyNames.set(variantSlug, legacy);
    return {
      catalogFamily: { slug, nameRu: slug === "close-grip-bench" ? "Жим узким хватом" : nameRu, nameEn: slug === "close-grip-bench" ? "Close-grip bench press" : nameEn, kind: index === 0 ? "base" : ["pause", "tempo", "drop", "slow"].includes(suffix) ? "execution" : "variation" },
      slug: variantSlug,
      ...current,
      muscleGroup,
      equipment: variantEquipment ?? equipment
    };
  });
}

const base: Variant = ["", "", ""];

const generatedCatalog: ExerciseCatalogEntry[] = [
  ...family("bench-press", "Жим лежа", "Bench press", "chest", "barbell", [base,
    ["close-grip", "узким хватом", "Close-grip"], ["wide-grip", "широким хватом", "Wide-grip"],
    ["pause", "с паузой", "Paused"], ["tempo", "в медленном темпе", "Tempo"],
    ["floor", "с пола", "Floor", "barbell"], ["smith", "в Смите", "Smith machine", "machine"]]),
  ...family("incline-bench-press", "Жим на наклонной скамье", "Incline bench press", "chest", "barbell", [base,
    ["low", "с малым углом", "Low-incline"], ["high", "с высоким углом", "High-incline"],
    ["pause", "с паузой", "Paused"], ["smith", "в Смите", "Smith machine", "machine"]]),
  ...family("decline-bench-press", "Жим на скамье вниз", "Decline bench press", "chest", "barbell", [base,
    ["close-grip", "узким хватом", "Close-grip"], ["pause", "с паузой", "Paused"],
    ["smith", "в Смите", "Smith machine", "machine"]]),
  ...family("dumbbell-bench-press", "Жим гантелей лежа", "Dumbbell bench press", "chest", "dumbbell", [base,
    ["neutral", "нейтральным хватом", "Neutral-grip"], ["alternating", "попеременно", "Alternating"],
    ["single-arm", "одной рукой", "Single-arm"], ["floor", "на полу", "Floor"], ["pause", "с паузой", "Paused"]]),
  ...family("incline-dumbbell-press", "Жим гантелей на наклонной скамье", "Incline dumbbell press", "chest", "dumbbell", [base,
    ["neutral", "нейтральным хватом", "Neutral-grip"], ["alternating", "попеременно", "Alternating"],
    ["single-arm", "одной рукой", "Single-arm"], ["low", "с малым углом", "Low-incline"]]),
  ...family("dumbbell-fly", "Разведение гантелей", "Dumbbell fly", "chest", "dumbbell", [base,
    ["incline", "на наклонной скамье", "Incline"], ["decline", "на скамье вниз", "Decline"],
    ["floor", "на полу", "Floor"], ["pause", "с паузой", "Paused"]]),
  ...family("push-up", "Отжимания", "Push-up", "chest", "bodyweight", [base,
    ["wide", "с широкой постановкой", "Wide"], ["diamond", "ромбом", "Diamond"],
    ["incline", "от опоры", "Incline"], ["decline", "с ногами на опоре", "Decline"],
    ["pause", "с паузой", "Paused"], ["explosive", "взрывные", "Explosive"], ["weighted", "с весом", "Weighted", "other"]]),
  ...family("chest-dip", "Отжимания на брусьях", "Chest dip", "chest", "bodyweight", [base,
    ["assisted", "с поддержкой", "Assisted", "machine"], ["weighted", "с весом", "Weighted", "other"],
    ["pause", "с паузой", "Paused"]]),
  ...family("cable-fly", "Сведение рук в кроссовере", "Cable fly", "chest", "machine", [base,
    ["high-to-low", "сверху вниз", "High-to-low"], ["low-to-high", "снизу вверх", "Low-to-high"],
    ["single-arm", "одной рукой", "Single-arm"], ["lying", "лежа", "Lying"], ["pause", "с паузой", "Paused"]]),
  ...family("chest-press-machine", "Жим в тренажере", "Machine chest press", "chest", "machine", [base,
    ["incline", "под наклоном", "Incline"], ["decline", "вниз", "Decline"],
    ["single-arm", "одной рукой", "Single-arm"], ["neutral", "нейтральным хватом", "Neutral-grip"]]),
  ...family("pec-deck", "Бабочка", "Pec deck", "chest", "machine", [base,
    ["single-arm", "одной рукой", "Single-arm"], ["pause", "с паузой", "Paused"]]),
  ...family("trx-fly", "Сведение рук в TRX", "TRX chest fly", "chest", "bodyweight", [base,
    ["incline", "с высокой опорой", "Incline"], ["pause", "с паузой", "Paused"]]),
  // Pullover trains the lats first (owner review 2026-10-16): listed under back, existing rows are moved by catalogueGroupCorrections.
  ...family("pullover", "Пуловер", "Pullover", "back", "dumbbell", [base,
    ["barbell", "со штангой", "Barbell", "barbell"], ["cable", "на блоке", "Cable", "machine"],
    ["machine", "в тренажере", "Machine", "machine"], ["straight-arm", "с прямыми руками", "Straight-arm"]]),

  ...family("deadlift", "Становая тяга", "Deadlift", "back", "barbell", [base,
    ["sumo", "сумо", "Sumo"], ["deficit", "с дефицита", "Deficit"], ["rack", "с плинтов", "Rack"],
    ["pause", "с паузой", "Paused"], ["tempo", "в медленном темпе", "Tempo"],
    ["trap-bar", "с трэп-грифом", "Trap-bar", "other"], ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"]]),
  ...family("pull-up", "Подтягивания", "Pull-up", "back", "bodyweight", [base,
    ["wide", "широким хватом", "Wide-grip"], ["neutral", "нейтральным хватом", "Neutral-grip"],
    ["chin", "обратным хватом", "Underhand"], ["assisted", "с поддержкой", "Assisted", "machine"],
    ["weighted", "с весом", "Weighted", "other"], ["pause", "с паузой", "Paused"], ["commando", "коммандо", "Commando"]]),
  ...family("lat-pulldown", "Тяга верхнего блока", "Lat pulldown", "back", "machine", [base,
    ["wide", "широким хватом", "Wide-grip"], ["close", "узким хватом", "Close-grip"],
    ["neutral", "нейтральным хватом", "Neutral-grip"], ["underhand", "обратным хватом", "Underhand"],
    ["single-arm", "одной рукой", "Single-arm"], ["behind-neck", "за голову", "Behind-the-neck"]]),
  ...family("barbell-row", "Тяга штанги в наклоне", "Barbell row", "back", "barbell", [base,
    ["underhand", "обратным хватом", "Underhand"], ["wide", "широким хватом", "Wide-grip"],
    ["pause", "с паузой", "Paused"], ["pendlay", "Пендли", "Pendlay"], ["landmine", "в лэндмайне", "Landmine", "other"]]),
  ...family("dumbbell-row", "Тяга гантели в наклоне", "Dumbbell row", "back", "dumbbell", [base,
    ["bench", "с опорой на скамью", "Bench-supported"], ["chest-supported", "грудью на скамье", "Chest-supported"],
    ["both-arms", "двумя руками", "Two-arm"], ["pause", "с паузой", "Paused"], ["elbows-out", "с локтями в стороны", "Elbows-out"]]),
  ...family("seated-cable-row", "Горизонтальная тяга блока", "Seated cable row", "back", "machine", [base,
    ["wide", "широким хватом", "Wide-grip"], ["close", "узким хватом", "Close-grip"],
    ["single-arm", "одной рукой", "Single-arm"], ["underhand", "обратным хватом", "Underhand"], ["rope", "с канатом", "Rope"]]),
  ...family("t-bar-row", "Тяга Т-грифа", "T-bar row", "back", "machine", [base,
    ["chest-supported", "с упором грудью", "Chest-supported"], ["wide", "широким хватом", "Wide-grip"],
    ["close", "узким хватом", "Close-grip"], ["single-arm", "одной рукой", "Single-arm"]]),
  ...family("machine-row", "Тяга в тренажере", "Machine row", "back", "machine", [base,
    ["high", "верхняя", "High"], ["low", "нижняя", "Low"], ["single-arm", "одной рукой", "Single-arm"],
    ["neutral", "нейтральным хватом", "Neutral-grip"]]),
  ...family("straight-arm-pulldown", "Тяга блока прямыми руками", "Straight-arm pulldown", "back", "machine", [base,
    ["rope", "с канатом", "Rope"], ["single-arm", "одной рукой", "Single-arm"], ["kneeling", "с колен", "Kneeling"]]),
  ...family("back-extension", "Гиперэкстензия", "Back extension", "back", "bodyweight", [base,
    ["weighted", "с весом", "Weighted", "other"], ["single-leg", "на одной ноге", "Single-leg"],
    ["machine", "в тренажере", "Machine", "machine"], ["reverse", "обратная", "Reverse"]]),

  ...family("squat", "Приседания", "Squat", "legs", "barbell", [base,
    ["high-bar", "с высокой постановкой грифа", "High-bar"], ["low-bar", "с низкой постановкой грифа", "Low-bar"],
    ["pause", "с паузой", "Paused"], ["box", "на ящик", "Box"], ["tempo", "в медленном темпе", "Tempo"],
    ["wide", "с широкой стойкой", "Wide-stance"], ["smith", "в Смите", "Smith machine", "machine"],
    ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"], ["bodyweight", "без веса", "Bodyweight", "bodyweight"]]),
  ...family("front-squat", "Фронтальные приседания", "Front squat", "legs", "barbell", [base,
    ["pause", "с паузой", "Paused"], ["cross-grip", "со скрещенным хватом", "Cross-grip"],
    ["zombie", "зомби", "Zombie"], ["smith", "в Смите", "Smith machine", "machine"]]),
  ...family("goblet-squat", "Гоблет-приседания", "Goblet squat", "legs", "dumbbell", [base,
    ["pause", "с паузой", "Paused"], ["heels-raised", "с приподнятыми пятками", "Heels-raised"],
    ["sumo", "сумо", "Sumo"], ["kettlebell", "с гирей", "Kettlebell", "other"]]),
  ...family("leg-press", "Жим ногами", "Leg press", "legs", "machine", [base,
    ["wide", "с широкой постановкой", "Wide-stance"], ["narrow", "с узкой постановкой", "Narrow-stance"],
    ["high-feet", "с высокой постановкой", "High-feet"], ["low-feet", "с низкой постановкой", "Low-feet"],
    ["single-leg", "одной ногой", "Single-leg"]]),
  ...family("hack-squat", "Гакк-приседания", "Hack squat", "legs", "machine", [base,
    ["wide", "с широкой постановкой", "Wide-stance"], ["narrow", "с узкой постановкой", "Narrow-stance"],
    ["pause", "с паузой", "Paused"]]),
  ...family("lunge", "Выпады", "Lunge", "legs", "dumbbell", [base,
    ["walking", "в движении", "Walking"], ["reverse", "назад", "Reverse"], ["forward", "вперед", "Forward"],
    ["barbell", "со штангой", "Barbell", "barbell"], ["smith", "в Смите", "Smith machine", "machine"],
    ["bodyweight", "без веса", "Bodyweight", "bodyweight"], ["deficit", "с возвышения", "Deficit"]]),
  ...family("split-squat", "Сплит-приседания", "Split squat", "legs", "dumbbell", [base,
    ["bulgarian", "болгарские", "Bulgarian"], ["front-foot-raised", "с передней ногой на опоре", "Front-foot-raised"],
    ["barbell", "со штангой", "Barbell", "barbell"], ["smith", "в Смите", "Smith machine", "machine"],
    ["bodyweight", "без веса", "Bodyweight", "bodyweight"]]),
  ...family("leg-extension", "Разгибание ног", "Leg extension", "legs", "machine", [base,
    ["single-leg", "одной ногой", "Single-leg"], ["pause", "с паузой", "Paused"], ["drop", "дроп-сет", "Drop-set"]]),
  ...family("leg-curl", "Сгибание ног", "Leg curl", "legs", "machine", [base,
    ["lying", "лежа", "Lying"], ["seated", "сидя", "Seated"], ["standing", "стоя", "Standing"],
    ["single-leg", "одной ногой", "Single-leg"], ["ball", "на фитболе", "Stability-ball", "bodyweight"]]),
  ...family("romanian-deadlift", "Румынская тяга", "Romanian deadlift", "legs", "barbell", [base,
    ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"], ["single-leg", "на одной ноге", "Single-leg", "dumbbell"],
    ["pause", "с паузой", "Paused"], ["smith", "в Смите", "Smith machine", "machine"], ["band", "с резиной", "Band", "other"]]),
  ...family("hip-thrust", "Ягодичный мост", "Hip thrust", "legs", "barbell", [base,
    ["single-leg", "на одной ноге", "Single-leg", "bodyweight"], ["machine", "в тренажере", "Machine", "machine"],
    ["band", "с резиной", "Band", "other"], ["dumbbell", "с гантелью", "Dumbbell", "dumbbell"], ["pause", "с паузой", "Paused"]]),
  ...family("calf-raise", "Подъем на носки", "Calf raise", "legs", "machine", [base,
    ["standing", "стоя", "Standing"], ["seated", "сидя", "Seated"], ["single-leg", "на одной ноге", "Single-leg"],
    ["leg-press", "в жиме ногами", "Leg-press"], ["smith", "в Смите", "Smith machine"],
    ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"], ["bodyweight", "без веса", "Bodyweight", "bodyweight"]]),
  ...family("step-up", "Зашагивания на платформу", "Step-up", "legs", "dumbbell", [base,
    ["high", "на высокую платформу", "High-box"], ["lateral", "боком", "Lateral"],
    ["barbell", "со штангой", "Barbell", "barbell"], ["bodyweight", "без веса", "Bodyweight", "bodyweight"]]),
  ...family("glute-kickback", "Отведение ноги назад", "Glute kickback", "legs", "machine", [base,
    ["cable", "в кроссовере", "Cable"], ["band", "с резиной", "Band", "other"],
    ["machine", "в тренажере", "Machine"], ["quadruped", "на четвереньках", "Quadruped", "bodyweight"]]),
  ...family("hip-abduction", "Разведение ног", "Hip abduction", "legs", "machine", [base,
    ["standing", "стоя", "Standing"], ["cable", "на блоке", "Cable"], ["band", "с резиной", "Band", "other"],
    ["side-lying", "лежа на боку", "Side-lying", "bodyweight"]]),
  ...family("hip-adduction", "Сведение ног", "Hip adduction", "legs", "machine", [base,
    ["standing", "стоя", "Standing"], ["cable", "на блоке", "Cable"], ["band", "с резиной", "Band", "other"]]),
  ...family("treadmill-walk", "Ходьба на беговой дорожке", "Treadmill walking", "legs", "machine", [base]),

  ...family("overhead-press", "Жим стоя", "Overhead press", "shoulders", "barbell", [base,
    ["seated", "сидя", "Seated"], ["behind-neck", "из-за головы", "Behind-the-neck"],
    ["push-press", "швунг", "Push press"], ["pause", "с паузой", "Paused"],
    ["smith", "в Смите", "Smith machine", "machine"], ["single-arm-landmine", "одной рукой в лэндмайне", "Single-arm landmine", "other"]]),
  ...family("dumbbell-shoulder-press", "Жим гантелей над головой", "Dumbbell shoulder press", "shoulders", "dumbbell", [base,
    ["seated", "сидя", "Seated"], ["arnold", "Арнольда", "Arnold"], ["neutral", "нейтральным хватом", "Neutral-grip"],
    ["alternating", "попеременно", "Alternating"], ["single-arm", "одной рукой", "Single-arm"]]),
  ...family("lateral-raise", "Подъем рук в стороны", "Lateral raise", "shoulders", "dumbbell", [base,
    ["seated", "сидя", "Seated"], ["leaning", "с наклоном", "Leaning"], ["cable", "на блоке", "Cable", "machine"],
    ["single-arm", "одной рукой", "Single-arm"], ["machine", "в тренажере", "Machine", "machine"],
    ["partial", "частичные", "Partial"], ["pause", "с паузой", "Paused"]]),
  ...family("front-raise", "Подъем рук перед собой", "Front raise", "shoulders", "dumbbell", [base,
    ["barbell", "со штангой", "Barbell", "barbell"], ["plate", "с диском", "Plate", "other"],
    ["cable", "на блоке", "Cable", "machine"], ["alternating", "попеременно", "Alternating"]]),
  ...family("reverse-fly", "Разведение рук на заднюю дельту", "Reverse fly", "shoulders", "dumbbell", [base,
    ["incline", "на наклонной скамье", "Incline"], ["seated", "сидя", "Seated"],
    ["cable", "в кроссовере", "Cable", "machine"], ["machine", "в тренажере", "Machine", "machine"],
    ["single-arm", "одной рукой", "Single-arm"]]),
  ...family("upright-row", "Тяга к подбородку", "Upright row", "shoulders", "barbell", [base,
    ["wide", "широким хватом", "Wide-grip"], ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"],
    ["cable", "на блоке", "Cable", "machine"], ["smith", "в Смите", "Smith machine", "machine"], ["rope", "с канатом", "Rope", "machine"]]),
  ...family("face-pull", "Тяга каната к лицу", "Face pull", "shoulders", "machine", [base,
    ["high", "с верхнего блока", "High cable"], ["seated", "сидя", "Seated"], ["band", "с резиной", "Band", "other"]]),
  ...family("shrug", "Шраги", "Shrug", "shoulders", "barbell", [base,
    ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"], ["behind-back", "за спиной", "Behind-the-back"],
    ["smith", "в Смите", "Smith machine", "machine"], ["machine", "в тренажере", "Machine", "machine"], ["trap-bar", "с трэп-грифом", "Trap-bar", "other"]]),

  ...family("dumbbell-curl", "Подъем гантелей на бицепс", "Dumbbell curl", "arms", "dumbbell", [base,
    ["alternating", "попеременно", "Alternating"], ["seated", "сидя", "Seated"], ["incline", "на наклонной скамье", "Incline"],
    ["supinating", "с супинацией", "Supinating"], ["concentration", "концентрированный", "Concentration"],
    ["spider", "паучий", "Spider"], ["standing", "стоя", "Standing"]]),
  ...family("barbell-curl", "Подъем штанги на бицепс", "Barbell curl", "arms", "barbell", [base,
    ["ez", "с EZ-грифом", "EZ-bar"], ["wide", "широким хватом", "Wide-grip"], ["close", "узким хватом", "Close-grip"],
    ["reverse", "обратным хватом", "Reverse"], ["drag", "с протяжкой", "Drag"], ["strict", "строгий", "Strict"]]),
  ...family("hammer-curl", "Молотковые сгибания", "Hammer curl", "arms", "dumbbell", [base,
    ["cross-body", "через корпус", "Cross-body"], ["rope", "с канатом", "Rope", "machine"],
    ["incline", "на наклонной скамье", "Incline"], ["alternating", "попеременно", "Alternating"]]),
  ...family("preacher-curl", "Сгибание на скамье Скотта", "Preacher curl", "arms", "barbell", [base,
    ["ez", "с EZ-грифом", "EZ-bar"], ["dumbbell", "с гантелью", "Dumbbell", "dumbbell"],
    ["machine", "в тренажере", "Machine", "machine"], ["single-arm", "одной рукой", "Single-arm", "dumbbell"]]),
  ...family("cable-curl", "Сгибание рук на блоке", "Cable curl", "arms", "machine", [base,
    ["rope", "с канатом", "Rope"], ["single-arm", "одной рукой", "Single-arm"], ["high", "с верхних блоков", "High cable"],
    ["behind-body", "из-за корпуса", "Behind-the-body"], ["lying", "лежа", "Lying"]]),
  ...family("triceps-pushdown", "Разгибание на трицепс", "Triceps pushdown", "arms", "machine", [base,
    ["rope", "с канатом", "Rope"], ["straight-bar", "с прямой рукоятью", "Straight-bar"],
    ["reverse-grip", "обратным хватом", "Reverse-grip"], ["single-arm", "одной рукой", "Single-arm"],
    ["cross-body", "через корпус", "Cross-body"], ["kneeling", "с колен", "Kneeling"]]),
  ...family("skull-crusher", "Французский жим лежа", "Skull crusher", "arms", "barbell", [base,
    ["ez", "с EZ-грифом", "EZ-bar"], ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"],
    ["incline", "на наклонной скамье", "Incline"], ["decline", "на скамье вниз", "Decline"]]),
  ...family("overhead-triceps-extension", "Разгибание рук из-за головы", "Overhead triceps extension", "arms", "dumbbell", [base,
    ["single-arm", "одной рукой", "Single-arm"], ["two-dumbbells", "с двумя гантелями", "Two-dumbbell"],
    ["cable", "на блоке", "Cable", "machine"], ["rope", "с канатом", "Rope", "machine"], ["barbell", "со штангой", "Barbell", "barbell"]]),
  ...family("close-grip-bench", "Трицепсовый жим лежа", "Triceps bench press", "arms", "barbell", [base,
    ["pause", "с паузой", "Paused"], ["smith", "в Смите", "Smith machine", "machine"], ["floor", "с пола", "Floor"]]),
  ...family("bench-dip", "Обратные отжимания", "Bench dip", "arms", "bodyweight", [base,
    ["weighted", "с весом", "Weighted", "other"], ["feet-raised", "с ногами на опоре", "Feet-raised"], ["pause", "с паузой", "Paused"]]),
  ...family("wrist-curl", "Сгибание кистей", "Wrist curl", "arms", "barbell", [base,
    ["reverse", "обратным хватом", "Reverse"], ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"],
    ["behind-back", "за спиной", "Behind-the-back"], ["cable", "на блоке", "Cable", "machine"], ["single-arm", "одной рукой", "Single-arm", "dumbbell"]]),

  ...family("plank", "Планка", "Plank", "core", "bodyweight", [base,
    ["side", "боковая", "Side"], ["reverse", "обратная", "Reverse"], ["weighted", "с весом", "Weighted", "other"],
    ["long-lever", "с длинным рычагом", "Long-lever"], ["shoulder-tap", "с касанием плеч", "Shoulder-tap"],
    ["feet-raised", "с ногами на опоре", "Feet-raised"], ["single-arm", "на одной руке", "Single-arm"]]),
  ...family("crunch", "Скручивания", "Crunch", "core", "bodyweight", [base,
    ["cable", "на верхнем блоке", "Cable", "machine"], ["reverse", "обратные", "Reverse"],
    ["decline", "на наклонной скамье", "Decline"], ["ball", "на фитболе", "Stability-ball", "other"],
    ["bicycle", "велосипед", "Bicycle"], ["weighted", "с весом", "Weighted", "other"]]),
  ...family("leg-raise", "Подъем ног", "Leg raise", "core", "bodyweight", [base,
    ["hanging", "в висе", "Hanging"], ["captains-chair", "в упоре", "Captain's-chair", "machine"],
    ["lying", "лежа", "Lying"], ["bent-knee", "с согнутыми ногами", "Bent-knee"],
    ["toes-to-bar", "носки к перекладине", "Toes-to-bar"], ["single-leg", "попеременно", "Alternating"]]),
  ...family("russian-twist", "Русские скручивания", "Russian twist", "core", "bodyweight", [base,
    ["weighted", "с весом", "Weighted", "other"], ["dumbbell", "с гантелью", "Dumbbell", "dumbbell"],
    ["cable", "на блоке", "Cable", "machine"], ["feet-raised", "с поднятыми ногами", "Feet-raised"]]),
  ...family("dead-bug", "Мертвый жук", "Dead bug", "core", "bodyweight", [base,
    ["band", "с резиной", "Band", "other"], ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"], ["ball", "с фитболом", "Stability-ball", "other"]]),
  ...family("pallof-press", "Жим Палофа", "Pallof press", "core", "machine", [base,
    ["kneeling", "с колен", "Kneeling"], ["half-kneeling", "на одном колене", "Half-kneeling"],
    ["overhead", "над головой", "Overhead"], ["band", "с резиной", "Band", "other"]]),
  ...family("ab-wheel", "Ролик для пресса", "Ab wheel rollout", "core", "other", [base,
    ["kneeling", "с колен", "Kneeling"], ["standing", "стоя", "Standing"], ["incline", "на наклонной", "Incline"], ["barbell", "со штангой", "Barbell", "barbell"]]),
  ...family("mountain-climber", "Альпинист", "Mountain climber", "core", "bodyweight", [base,
    ["cross-body", "крест-накрест", "Cross-body"], ["slow", "медленный", "Slow"], ["slider", "на слайдерах", "Slider", "other"]]),
  ...family("side-bend", "Наклоны в сторону", "Side bend", "core", "dumbbell", [base,
    ["cable", "на блоке", "Cable", "machine"], ["overhead", "с весом над головой", "Overhead"],
    ["back-extension", "на гиперэкстензии", "Back-extension", "bodyweight"], ["kettlebell", "с гирей", "Kettlebell", "other"]]),
  ...family("woodchop", "Дровосек", "Woodchop", "core", "machine", [base,
    ["high-to-low", "сверху вниз", "High-to-low"], ["low-to-high", "снизу вверх", "Low-to-high"],
    ["kneeling", "с колен", "Kneeling"], ["band", "с резиной", "Band", "other"]]),

  // Added 2026-10-14: common gym movements and cardio that were missing. Existing diaries receive them additively
  // (missing slugs only, see scripts/lib/add-missing-catalogue.mjs); nothing existing is changed.
  ...family("stiff-leg-deadlift", "Становая тяга на прямых ногах", "Stiff-leg deadlift", "legs", "barbell", [base,
    ["dumbbell", "с гантелями", "Dumbbell", "dumbbell"]]),
  ...family("good-morning", "Наклоны со штангой (гуд морнинг)", "Good morning", "back", "barbell", [base,
    ["seated", "сидя", "Seated"]]),
  ...family("kettlebell-swing", "Махи гирей", "Kettlebell swing", "legs", "other", [base,
    ["single-arm", "одной рукой", "Single-arm"]]),
  ...family("inverted-row", "Австралийские подтягивания", "Inverted row", "back", "bodyweight", [base,
    ["trx", "в TRX", "TRX"], ["feet-raised", "с ногами на опоре", "Feet-raised"]]),
  ...family("triceps-dip", "Отжимания на брусьях на трицепс", "Triceps dip", "arms", "bodyweight", [base,
    ["weighted", "с весом", "Weighted", "other"], ["assisted", "с поддержкой", "Assisted", "machine"]]),
  ...family("triceps-kickback", "Разгибание руки с гантелью в наклоне", "Triceps kickback", "arms", "dumbbell", [base,
    ["cable", "на блоке", "Cable", "machine"]]),
  ...family("seated-dumbbell-press", "Жим гантелей сидя под углом 90°", "Seated upright dumbbell press", "shoulders", "dumbbell", [base]),
  ...family("treadmill-run", "Бег на беговой дорожке", "Treadmill running", "legs", "machine", [base,
    ["incline", "в гору", "Incline"]]),
  ...family("running", "Бег", "Running", "legs", "bodyweight", [base]),
  ...family("stationary-bike", "Велотренажер", "Stationary bike", "legs", "machine", [base]),
  ...family("elliptical", "Эллипсоид", "Elliptical trainer", "legs", "machine", [base]),
  ...family("rowing-machine", "Гребной тренажер", "Rowing machine", "back", "machine", [base]),
  ...family("stair-climber", "Степпер", "Stair climber", "legs", "machine", [base]),
  ...family("jump-rope", "Скакалка", "Jump rope", "legs", "other", [base])
];

// Removed from the catalogue on the owner's instruction (2026-10-14 review): execution techniques that are not separate
// exercises (pause/tempo/drop-set on accessory moves), duplicates of a family's base movement, and rare or risky variants.
// Servers delete such a row only when nobody ever recorded, planned, favourited or categorised it; otherwise it stays
// visible only to the people who used it, so no history, record or template is lost.
export const retiredCatalogueSlugs: ReadonlySet<string> = new Set([
  "incline-bench-press-pause", "decline-bench-press-pause", "decline-bench-press-close-grip", "dumbbell-bench-press-pause", "dumbbell-fly-pause",
  "push-up-pause", "chest-dip-pause", "cable-fly-pause", "pec-deck-pause", "trx-fly-pause", "bench-press-tempo",
  "deadlift-tempo", "pull-up-pause", "pull-up-commando", "lat-pulldown-behind-neck", "barbell-row-pause", "dumbbell-row-pause",
  "straight-arm-pulldown-kneeling", "squat-high-bar", "squat-tempo", "front-squat-zombie", "goblet-squat-pause", "hack-squat-pause",
  "lunge-forward", "leg-extension-pause", "leg-extension-drop", "romanian-deadlift-pause", "hip-thrust-pause", "calf-raise-standing",
  "overhead-press-behind-neck", "overhead-press-pause", "lateral-raise-partial", "lateral-raise-pause",
  "dumbbell-curl-standing", "preacher-curl-single-arm", "cable-curl-lying", "triceps-pushdown-cross-body", "triceps-pushdown-kneeling",
  "close-grip-bench-pause", "bench-dip-pause", "wrist-curl-behind-back", "plank-long-lever", "dead-bug-ball", "pallof-press-overhead",
  "ab-wheel-barbell", "mountain-climber-slow", "side-bend-back-extension", "woodchop-kneeling"
]);

export const exerciseCatalog: ExerciseCatalogEntry[] = generatedCatalog.filter((exercise) => !retiredCatalogueSlugs.has(exercise.slug)).map((exercise) => {
  const correction = exerciseNameCorrections.find((entry) => entry.slug === exercise.slug);
  return correction ? { ...exercise, ...correction.current } : exercise;
});

const catalogBySlug = new Map(exerciseCatalog.map((exercise) => [exercise.slug, exercise]));

// Renames from the 2026-10-14 review, in the same shape as the hand-written corrections. Slugs that already have a
// hand-written correction keep it, so no row is renamed twice.
export const catalogueNameCorrections: ReadonlyArray<{ slug: string; previous: Names; current: Names; classification: { muscleGroup: string; equipment: string } }> =
  [...legacyNames].flatMap(([slug, previous]) => {
    const entry = catalogBySlug.get(slug);
    if (!entry || exerciseNameCorrections.some((item) => item.slug === slug)) return [];
    return [{ slug, previous, current: { nameRu: entry.nameRu, nameEn: entry.nameEn }, classification: { muscleGroup: entry.muscleGroup, equipment: entry.equipment } }];
  });

// Muscle-group moves of public catalogue rows; applied on the server before name corrections, which match the new group.
export const catalogueGroupCorrections: ReadonlyArray<{ slug: string; from: string; to: string; equipment: string }> =
  exerciseCatalog.filter((entry) => entry.slug === "pullover" || entry.slug.startsWith("pullover-")).map((entry) => ({ slug: entry.slug, from: "chest", to: entry.muscleGroup, equipment: entry.equipment }));

// Old names still find, group and guide a catalogue exercise until the server has renamed it.
export function catalogueNamesFor(exercise: { slug?: string; createdById?: string | null; nameRu: string; nameEn: string; muscleGroup?: string; equipment?: string }): Names[] {
  if (!exercise.slug || exercise.createdById) return [];
  const renamed = catalogueNameCorrections.find((item) => item.slug === exercise.slug);
  if (!renamed || exercise.muscleGroup && exercise.muscleGroup !== renamed.classification.muscleGroup || exercise.equipment && exercise.equipment !== renamed.classification.equipment) return [];
  return [renamed.previous, renamed.current].some((names) => names.nameRu === exercise.nameRu && names.nameEn === exercise.nameEn) ? [renamed.previous, renamed.current] : [];
}

export function catalogueSearchAliases(exercise: Parameters<typeof catalogueNamesFor>[0]): string[] {
  return [...new Set([...exerciseSearchAliases(exercise), ...catalogueNamesFor(exercise).flatMap((names) => [names.nameRu, names.nameEn])])];
}

// Group only untouched public seed entries, never personal exercises or inferred name matches.
export function exerciseCatalogFamily(exercise: Pick<Exercise, "slug" | "nameRu" | "nameEn" | "muscleGroup" | "equipment" | "createdById">): ExerciseCatalogFamily | null {
  if (!exercise.slug || exercise.createdById) return null;
  const entry = catalogBySlug.get(exercise.slug);
  if (!entry || exercise.muscleGroup !== entry.muscleGroup || exercise.equipment !== entry.equipment) return null;
  const correction = exerciseNameCorrections.find((item) => item.slug === exercise.slug);
  const namesMatch = (exercise.nameRu === entry.nameRu && exercise.nameEn === entry.nameEn)
    || (correction && exercise.nameRu === correction.previous.nameRu && exercise.nameEn === correction.previous.nameEn)
    || catalogueNamesFor(exercise).length > 0;
  return namesMatch ? { ...entry.catalogFamily } : null;
}


