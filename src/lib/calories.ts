import type { FoodItem, FoodLog, Unit } from '../types';

/** Parse user input into a finite, non-negative number (empty/invalid → 0). */
export function num(v: unknown): number {
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? v : 0;
  if (typeof v !== 'string') return 0;
  const n = parseFloat(v.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function gramsFor(food: FoodItem, amount: number, unit: Unit): number {
  const a = num(amount);
  switch (unit) {
    case 'pcs': return a * (food.gramsPerPcs ?? 100);
    case 'cup': return a * (food.gramsPerCup ?? 200);
    case 'ml':
    case 'g':
    default: return a;
  }
}

export function kcalFor(food: FoodItem, amount: number, unit: Unit): number {
  return Math.round((gramsFor(food, amount, unit) * food.kcalPer100g) / 100);
}

/** Grams of protein to one decimal; undefined when the food has no protein value. */
export function proteinFor(food: FoodItem, amount: number, unit: Unit): number | undefined {
  if (food.proteinPer100g === undefined) return undefined;
  return Math.round((gramsFor(food, amount, unit) * food.proteinPer100g) / 10) / 10;
}

/** Total protein of logged foods; entries without a value count as 0. */
export function totalProtein(logs: FoodLog[]): number {
  return Math.round(logs.reduce((a, f) => a + (f.protein || 0), 0) * 10) / 10;
}

/** Units that make sense for a food. */
export function unitsFor(food: FoodItem): Unit[] {
  const u: Unit[] = [];
  if (food.gramsPerPcs) u.push('pcs');
  if (food.gramsPerCup) u.push('cup');
  u.push('g');
  return u;
}
