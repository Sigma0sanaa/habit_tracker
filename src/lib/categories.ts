import type { CatId, DayEntry, Settings } from '../types';
import { DEFAULT_GOALS } from '../defaults';

export const ALL_CATS: CatId[] = ['sleep', 'water', 'gym', 'food', 'health', 'habits', 'work', 'study', 'mood'];

/** Ring / chip colour per category. Chosen to stay readable on both dark and light themes. */
export const CAT_COLOR: Record<CatId, string> = {
  sleep: '#9b8cf2',
  water: '#4fb0f0',
  gym: '#f29a52',
  food: '#e2c044',
  health: '#ef6f86',
  habits: '#62c98d',
  work: '#8ea4bf',
  study: '#c387ef',
  mood: '#ee82c0',
};

export interface Progress {
  value: number;
  goal: number;
  /** 0..1, capped. null when the category has nothing to measure (e.g. no meds set up). */
  pct: number | null;
}

const ratio = (v: number, g: number) => (g > 0 ? Math.min(1, Math.max(0, v / g)) : null);

export function progress(cat: CatId, d: DayEntry | undefined, s: Settings): Progress {
  const goals = { ...DEFAULT_GOALS, ...(s.goals ?? {}) };
  switch (cat) {
    case 'sleep': { const v = d?.health?.sleepHours ?? 0; return { value: v, goal: goals.sleepH, pct: ratio(v, goals.sleepH) }; }
    case 'water': { const v = d?.water?.ml ?? 0; return { value: v, goal: goals.waterMl, pct: ratio(v, goals.waterMl) }; }
    case 'gym': { const v = d?.gym?.minutes ?? 0; return { value: v, goal: goals.gymMin, pct: ratio(v, goals.gymMin) }; }
    case 'food': {
      const v = (d?.food ?? []).reduce((a, f) => a + (f.kcal || 0), 0);
      const g = s.kcalGoal || 0;
      return { value: v, goal: g, pct: ratio(v, g) };
    }
    case 'health': {
      const meds = s.meds.filter(m => !m.archived);
      const v = meds.filter(m => d?.health?.meds?.[m.id]).length;
      return { value: v, goal: meds.length, pct: ratio(v, meds.length) };
    }
    case 'habits': {
      const hs = s.habits.filter(h => !h.archived);
      const v = hs.filter(h => d?.habits?.[h.id]).length;
      return { value: v, goal: hs.length, pct: ratio(v, hs.length) };
    }
    case 'work': { const v = d?.work?.hours ?? 0; return { value: v, goal: goals.workH, pct: ratio(v, goals.workH) }; }
    case 'study': { const v = d?.study?.hours ?? 0; return { value: v, goal: goals.studyH, pct: ratio(v, goals.studyH) }; }
    case 'mood': { const v = typeof d?.rating === 'number' ? d.rating : 0; return { value: v, goal: 10, pct: v ? v / 10 : 0 }; }
  }
}

/** Average completion across the categories that can be measured, 0..100. */
export function overall(cats: CatId[], d: DayEntry | undefined, s: Settings): number | null {
  const ps = cats.map(c => progress(c, d, s).pct).filter((p): p is number => p !== null);
  if (!ps.length) return null;
  return Math.round((ps.reduce((a, b) => a + b, 0) / ps.length) * 100);
}

export const hhmm = (d = new Date()) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
export const minutesOf = (at: string) => { const [h, m] = at.split(':').map(Number); return h * 60 + (m || 0); };
