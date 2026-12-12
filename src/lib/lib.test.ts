import { describe, it, expect } from 'vitest';
import { num, kcalFor, proteinFor, totalProtein, gramsFor } from './calories';
import { monthDays, addDays, ymd } from './dates';
import { dayReview, monthReview } from './review';
import { BASE_FOODS } from '../data/foods';
import type { Settings } from '../types';

const buuz = BASE_FOODS.find(f => f.id === 'buuz')!;
const settings: Settings = {
  habits: [{ id: 'a', name: 'Read' }, { id: 'b', name: 'Walk' }, { id: 'old', name: 'Old', archived: true }],
  meds: [{ id: 'm1', name: 'Vit D' }],
  foods: [], exercises: [], lang: 'mn',
  theme: { bg: '#000', surface: '#111', text: '#fff', muted: '#888', accent: '#ccc' },
};

describe('calories', () => {
  it('num parses safely', () => {
    expect(num('')).toBe(0);
    expect(num('7.5')).toBe(7.5);
    expect(num('7,5')).toBe(7.5);
    expect(num('abc')).toBe(0);
    expect(num(NaN)).toBe(0);
    expect(num(-3)).toBe(0);
  });
  it('kcal for pieces', () => {
    expect(gramsFor(buuz, 3, 'pcs')).toBe(150);
    expect(kcalFor(buuz, 3, 'pcs')).toBe(Math.round(150 * buuz.kcalPer100g / 100));
  });
  it('protein: scales with amount, unknown stays undefined', () => {
    const egg = { id: 'e', name: 'e', kcalPer100g: 145, proteinPer100g: 12.5, gramsPerPcs: 50 };
    expect(proteinFor(egg, 3, 'pcs')).toBe(18.8);
    expect(proteinFor({ ...egg, proteinPer100g: 0 }, 1, 'pcs')).toBe(0);
    expect(proteinFor({ ...egg, proteinPer100g: undefined }, 1, 'pcs')).toBeUndefined();
    const log = { id: '1', name: 'x', amount: 1, unit: 'g' as const, grams: 1, kcal: 1 };
    expect(totalProtein([{ ...log, protein: 0.1 }, { ...log, protein: 0.2 }, log])).toBe(0.3);
  });
  it('kcal for grams', () => {
    expect(kcalFor({ id: 'x', name: 'x', kcalPer100g: 200 }, 50, 'g')).toBe(100);
  });
});

describe('dates', () => {
  it('month lengths', () => {
    expect(monthDays(2026, 1).length).toBe(28);
    expect(monthDays(2028, 1).length).toBe(29);
    expect(monthDays(2026, 11).length).toBe(31);
    expect(monthDays(2026, 10)[0]).toBe('2026-11-01');
  });
  it('addDays crosses months', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(ymd(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('review', () => {
  it('empty day', () => {
    const r = dayReview(undefined, settings);
    expect(r.habitPct).toBe(0);
    expect(r.rating).toBeNull();
    expect(r.hasData).toBe(false);
    expect(r.habitsTotal).toBe(2);
  });
  it('ignores archived and unknown habit ids', () => {
    const r = dayReview({ habits: { a: true, old: true, ghost: true } }, settings);
    expect(r.habitsDone).toBe(1);
    expect(r.habitPct).toBe(50);
  });
  it('month review', () => {
    const keys = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];
    const m = monthReview({
      '2026-12-01': { rating: 8, habits: { a: true, b: true }, health: { sleepHours: 7 } },
      '2026-12-02': { rating: 4, habits: { a: true }, health: { sleepHours: 6 }, gym: { minutes: 90 } },
      '2026-12-03': { food: [{ id: '1', name: 'x', amount: 1, unit: 'g', grams: 1, kcal: 500 }] },
    }, keys, settings);
    expect(m.daysLogged).toBe(3);
    expect(m.avgRating).toBe(6);
    expect(m.avgSleep).toBe(6.5);
    expect(m.avgKcal).toBe(500);
    expect(m.gymHours).toBe(1.5);
    expect(m.bestDay).toEqual({ key: '2026-12-01', rating: 8 });
    expect(m.worstDay).toEqual({ key: '2026-12-02', rating: 4 });
    expect(m.habitStats.find(h => h.id === 'a')!.pct).toBe(50);
    expect(m.habitStats.length).toBe(2);
  });
});
