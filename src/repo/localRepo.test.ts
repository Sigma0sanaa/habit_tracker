import { describe, it, expect } from 'vitest';
import { createLocalRepo } from './localRepo';
import { deepMerge } from './types';

class MemStorage implements Storage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.get(k) ?? null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, v); }
}

describe('localRepo', () => {
  it('saveDay merges nested objects and replaces arrays', async () => {
    const repo = createLocalRepo(new MemStorage());
    let latest: any = null;
    repo.watchDay('u', '2026-12-12', d => { latest = d; });
    await repo.saveDay('u', '2026-12-12', { health: { sleepHours: 7 }, food: [{ id: '1', name: 'a', amount: 1, unit: 'g', grams: 1, kcal: 1 }] });
    await repo.saveDay('u', '2026-12-12', { health: { meds: { m: true } }, food: [] });
    expect(latest).toEqual({ health: { sleepHours: 7, meds: { m: true } }, food: [] });
  });
  it('watchRange returns only days in range', async () => {
    const repo = createLocalRepo(new MemStorage());
    await repo.saveDay('u', '2026-11-30', { rating: 1 });
    await repo.saveDay('u', '2026-12-01', { rating: 5 });
    await repo.saveDay('u', '2026-12-31', { rating: 9 });
    let got: any = null;
    repo.watchRange('u', '2026-12-01', '2026-12-31', d => { got = d; });
    expect(Object.keys(got).sort()).toEqual(['2026-12-01', '2026-12-31']);
  });
  it('exports everything that was saved', async () => {
    const repo = createLocalRepo(new MemStorage());
    await repo.saveSettings('u', { lang: 'en' });
    await repo.saveDay('u', '2026-12-01', { rating: 5 });
    await repo.saveDay('other', '2026-12-01', { rating: 1 });
    expect(await repo.exportData('u')).toEqual({ settings: { lang: 'en' }, days: { '2026-12-01': { rating: 5 } } });
  });
  it('deepMerge ignores undefined', () => {
    expect(deepMerge({ a: 1 }, { a: undefined } as any)).toEqual({ a: 1 });
  });
});
