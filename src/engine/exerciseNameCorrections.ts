type Correction = {
  slug: string;
  previous: { nameRu: string; nameEn: string };
  current: { nameRu: string; nameEn: string };
  classification?: { muscleGroup: string; equipment: string };
};

export const exerciseNameCorrections: readonly Correction[] = [
  { slug: "bench-press-floor", previous: { nameRu: "Жим лежа с пола", nameEn: "Floor Bench press" }, current: { nameRu: "Жим штанги лежа на полу", nameEn: "Barbell floor press" } },
  { slug: "dumbbell-bench-press-floor", previous: { nameRu: "Жим гантелей лежа на полу", nameEn: "Floor Dumbbell bench press" }, current: { nameRu: "Жим гантелей лежа на полу", nameEn: "Dumbbell floor press" } },
  { slug: "overhead-press-seated", previous: { nameRu: "Жим стоя сидя", nameEn: "Seated Overhead press" }, current: { nameRu: "Жим штанги сидя", nameEn: "Seated barbell overhead press" } },
  { slug: "overhead-press-push-press", previous: { nameRu: "Жим стоя швунг", nameEn: "Push press Overhead press" }, current: { nameRu: "Жимовой швунг со штангой", nameEn: "Barbell push press" } },
  { slug: "leg-raise-toes-to-bar", previous: { nameRu: "Подъем ног носки к перекладине", nameEn: "Toes-to-bar Leg raise" }, current: { nameRu: "Подъем носков к перекладине", nameEn: "Toes-to-bar" } },
  { slug: "leg-curl-ball", previous: { nameRu: "Сгибание ног на фитболе", nameEn: "Stability-ball Leg curl" }, current: { nameRu: "Сгибание ног на фитболе", nameEn: "Stability ball hamstring curl" } },
  { slug: "cable-curl-high", previous: { nameRu: "Сгибание рук на блоке с верхних блоков", nameEn: "High cable Cable curl" }, current: { nameRu: "Сгибание рук на верхних блоках", nameEn: "High cable curl" } },
  { slug: "step-up-high", previous: { nameRu: "Зашагивания на платформу на высокую платформу", nameEn: "High-box Step-up" }, current: { nameRu: "Зашагивания на высокую платформу", nameEn: "High-box step-up" } },
  { slug: "hip-thrust", previous: { nameRu: "Ягодичный мост", nameEn: "Hip thrust" }, current: { nameRu: "Ягодичный мост со штангой", nameEn: "Barbell hip thrust" }, classification: { muscleGroup: "legs", equipment: "barbell" } },
  { slug: "close-grip-bench", previous: { nameRu: "Трицепсовый жим лежа", nameEn: "Triceps bench press" }, current: { nameRu: "Жим штанги лежа узким хватом", nameEn: "Close-grip barbell bench press" }, classification: { muscleGroup: "arms", equipment: "barbell" } },
  { slug: "close-grip-bench-pause", previous: { nameRu: "Трицепсовый жим лежа с паузой", nameEn: "Paused Triceps bench press" }, current: { nameRu: "Жим штанги лежа узким хватом с паузой", nameEn: "Paused close-grip barbell bench press" }, classification: { muscleGroup: "arms", equipment: "barbell" } },
  { slug: "close-grip-bench-smith", previous: { nameRu: "Трицепсовый жим лежа в Смите", nameEn: "Smith machine Triceps bench press" }, current: { nameRu: "Жим лежа узким хватом в Смите", nameEn: "Smith machine close-grip bench press" }, classification: { muscleGroup: "arms", equipment: "machine" } },
  { slug: "close-grip-bench-floor", previous: { nameRu: "Трицепсовый жим лежа с пола", nameEn: "Floor Triceps bench press" }, current: { nameRu: "Жим штанги лежа на полу узким хватом", nameEn: "Close-grip barbell floor press" }, classification: { muscleGroup: "arms", equipment: "barbell" } },
  // Owner's request 2026-11-09: the counterweight machine is called «гравитрон» in gyms, not «поддержка».
  { slug: "pull-up-assisted", previous: { nameRu: "Подтягивания с поддержкой", nameEn: "Assisted pull-up" }, current: { nameRu: "Подтягивания в гравитроне", nameEn: "Gravitron pull-up" }, classification: { muscleGroup: "back", equipment: "machine" } },
  { slug: "chest-dip-assisted", previous: { nameRu: "Отжимания на брусьях с поддержкой", nameEn: "Assisted chest dip" }, current: { nameRu: "Отжимания на брусьях в гравитроне", nameEn: "Gravitron chest dip" }, classification: { muscleGroup: "chest", equipment: "machine" } },
  { slug: "triceps-dip-assisted", previous: { nameRu: "Отжимания на брусьях на трицепс с поддержкой", nameEn: "Assisted triceps dip" }, current: { nameRu: "Отжимания на брусьях на трицепс в гравитроне", nameEn: "Gravitron triceps dip" }, classification: { muscleGroup: "arms", equipment: "machine" } }
];

export function exerciseSearchAliases(exercise: { slug?: string; createdById?: string | null; nameRu: string; nameEn: string; muscleGroup?: string; equipment?: string }): string[] {
  if (exercise.createdById) return [];
  const entry = exerciseNameCorrections.find((item) => item.slug === exercise.slug);
  if (!entry) return [];
  if (entry.classification && (exercise.muscleGroup !== entry.classification.muscleGroup || exercise.equipment !== entry.classification.equipment)) return [];
  const known = [entry.previous, entry.current].some((names) => names.nameRu === exercise.nameRu && names.nameEn === exercise.nameEn);
  return known ? [...new Set([entry.previous.nameRu, entry.previous.nameEn, entry.current.nameRu, entry.current.nameEn])] : [];
}
