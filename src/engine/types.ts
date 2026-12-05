export type Locale = "ru" | "en";
export type Theme = "system" | "light" | "dark";
export type ExercisePerformanceMode = "strength" | "bodyweight" | "duration" | "distance";

export type ExerciseCatalogFamily = {
  slug: string;
  nameRu: string;
  nameEn: string;
  kind: "base" | "variation" | "execution";
};

export type Exercise = {
  id: string;
  slug?: string;
  nameRu: string;
  nameEn: string;
  searchAliases?: string[];
  catalogFamily?: ExerciseCatalogFamily | null;
  muscleGroup: string;
  /** Optional precise muscles inside `muscleGroup`, comma-separated codes from `muscleDetails`. */
  targetMuscles?: string | null;
  equipment: string;
  createdById?: string | null;
  isFavorite?: boolean;
  lastUsedAt?: string | null;
};

export type ExerciseReferenceSet = {
  weightKg: number;
  reps: number;
  multiplier: number;
  restSec?: number | null;
  distanceKm?: number | null;
  durationSec?: number | null;
  rpe?: number | null;
  isWarmup?: boolean;
  isDropSet?: boolean;
};
