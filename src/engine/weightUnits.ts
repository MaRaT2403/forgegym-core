export type WeightUnit = "kg" | "lb";

// International avoirdupois pound; NIST SP 811, Appendix B.8.
export const KG_PER_POUND = 0.45359237;
export const weightFromKg = (kg: number, unit: WeightUnit) => unit === "lb" ? kg / KG_PER_POUND : kg;
export const weightToKg = (value: number, unit: WeightUnit) => unit === "lb" ? value * KG_PER_POUND : value;
