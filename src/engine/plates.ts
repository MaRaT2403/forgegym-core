import type { WeightUnit } from './weightUnits.js';

export const plateSizes = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] } as const;
export const barWeights = { kg: [20, 15, 10], lb: [45, 35, 15] } as const;
const STORAGE_KEY = 'forge.plates.v1';
const SCALE = 1000;

export type PlateBreakdown = { status: 'ok' | 'below-bar' | 'inexact'; perSide: number[]; remainder: number };
export type PlatePreference = { open: boolean; bar: Record<WeightUnit, number> };

// Greedy loading with the standard gym set; integer arithmetic keeps 1.25/2.5 exact.
export function plateBreakdown(total: number, bar: number, unit: WeightUnit): PlateBreakdown | null {
  if (!Number.isFinite(total) || total <= 0 || total > 2000) return null;
  let side = Math.round(total * SCALE) - Math.round(bar * SCALE);
  if (side < 0) return { status: 'below-bar', perSide: [], remainder: 0 };
  const perSide: number[] = [];
  for (const plate of plateSizes[unit]) {
    const pair = Math.round(plate * SCALE) * 2;
    while (side >= pair) { perSide.push(plate); side -= pair; }
  }
  return { status: side ? 'inexact' : 'ok', perSide, remainder: side / SCALE };
}

export function readPlatePreference(): PlatePreference {
  const fallback: PlatePreference = { open: false, bar: { kg: 20, lb: 45 } };
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (!stored || typeof stored !== 'object') return fallback;
    const bar = (unit: WeightUnit) => (barWeights[unit] as readonly number[]).includes(stored.bar?.[unit]) ? stored.bar[unit] as number : fallback.bar[unit];
    return { open: stored.open === true, bar: { kg: bar('kg'), lb: bar('lb') } };
  } catch { return fallback; }
}

export function writePlatePreference(preference: PlatePreference) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preference)); } catch { /* A device-only convenience; entry must keep working without storage. */ }
}
