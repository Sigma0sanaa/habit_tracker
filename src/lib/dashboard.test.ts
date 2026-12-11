import { describe, it, expect } from 'vitest';
import { overall, progress } from './categories';
import { moodOf, nudges } from './buddy';
import { defaultSettings } from '../defaults';
import type { Settings } from '../types';

const s: Settings = { ...defaultSettings(), meds: [{ id: 'm1', name: 'Vit D' }], dashboard: ['water', 'sleep', 'gym', 'health', 'habits', 'food', 'mood'] };
const at = (h: number, m = 0) => new Date(2026, 11, 12, h, m);

describe('category progress', () => {
  it('water against goal, capped at 1', () => {
    expect(progress('water', { water: { ml: 1000 } }, s).pct).toBe(0.5);
    expect(progress('water', { water: { ml: 5000 } }, s).pct).toBe(1);
  });
  it('health has nothing to measure without meds', () => {
    expect(progress('health', {}, { ...s, meds: [] }).pct).toBeNull();
  });
  it('overall averages measurable categories', () => {
    expect(overall(['water', 'sleep'], { water: { ml: 2000 }, health: { sleepHours: 4 } }, s)).toBe(75);
    expect(overall([], {}, s)).toBeNull();
  });
});

describe('buddy nudges', () => {
  it('says nothing in the early morning on an empty day', () => {
    expect(nudges({}, s, at(5))).toEqual([]);
  });
  it('reminds to drink when behind pace', () => {
    const n = nudges({ water: { ml: 200 } }, s, at(14));
    expect(n.find(x => x.id === 'water')?.action).toEqual({ kind: 'water', ml: 250 });
  });
  it('does not nag about water when on pace', () => {
    expect(nudges({ water: { ml: 1100 } }, s, at(14)).some(x => x.id === 'water')).toBe(false);
  });
  it('reminds exercise in the afternoon, medicine in the morning', () => {
    const ids = nudges({ health: { sleepHours: 8 } }, s, at(16)).map(x => x.id);
    expect(ids).toContain('gym');
    expect(ids).toContain('meds');
    expect(ids).not.toContain('sleep');
  });
  it('only nudges categories the user tracks', () => {
    expect(nudges({}, { ...s, dashboard: ['sleep'] }, at(16)).map(x => x.id)).toEqual(['sleep']);
  });
  it('mood follows how much is left', () => {
    expect(moodOf([])).toBe('happy');
    expect(moodOf(nudges({}, s, at(19)))).toBe('worried');
  });
});
