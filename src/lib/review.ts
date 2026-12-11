import type { DayEntry, Settings } from '../types';

export interface DayReview {
  habitsDone: number;
  habitsTotal: number;
  habitPct: number;       // 0-100
  kcal: number;
  sleepHours: number | null;
  gymMinutes: number;
  exerciseCount: number;
  workHours: number;
  studyHours: number;
  medsTaken: number;
  medsTotal: number;
  rating: number | null;
  hasData: boolean;
}

const activeHabits = (s: Settings) => s.habits.filter(h => !h.archived);
const activeMeds = (s: Settings) => s.meds.filter(m => !m.archived);

export function hasData(d: DayEntry | undefined): boolean {
  if (!d) return false;
  return Boolean(
    d.rating || d.journal?.trim() ||
    Object.values(d.habits ?? {}).some(Boolean) ||
    d.health?.sleepHours || Object.values(d.health?.meds ?? {}).some(Boolean) ||
    d.gym?.minutes || d.gym?.exercises?.length ||
    d.food?.length || d.water?.ml || d.work?.hours || d.study?.hours,
  );
}

export function dayReview(d: DayEntry | undefined, s: Settings): DayReview {
  const habits = activeHabits(s);
  const meds = activeMeds(s);
  const habitsDone = habits.filter(h => d?.habits?.[h.id]).length;
  return {
    habitsDone,
    habitsTotal: habits.length,
    habitPct: habits.length ? Math.round((habitsDone / habits.length) * 100) : 0,
    kcal: (d?.food ?? []).reduce((a, f) => a + (f.kcal || 0), 0),
    sleepHours: d?.health?.sleepHours ? d.health.sleepHours : null,
    gymMinutes: d?.gym?.minutes ?? 0,
    exerciseCount: d?.gym?.exercises?.length ?? 0,
    workHours: d?.work?.hours ?? 0,
    studyHours: d?.study?.hours ?? 0,
    medsTaken: meds.filter(m => d?.health?.meds?.[m.id]).length,
    medsTotal: meds.length,
    rating: typeof d?.rating === 'number' ? d.rating : null,
    hasData: hasData(d),
  };
}

export interface MonthReview {
  daysLogged: number;
  avgRating: number | null;
  avgSleep: number | null;
  avgKcal: number | null;
  avgHabitPct: number;
  gymHours: number;
  gymDays: number;
  workHours: number;
  studyHours: number;
  habitStats: { id: string; name: string; done: number; pct: number }[];
  bestDay: { key: string; rating: number } | null;
  worstDay: { key: string; rating: number } | null;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const round1 = (n: number | null) => (n === null ? null : Math.round(n * 10) / 10);

/** keys: the day keys to count over (e.g. the month's days up to today). */
export function monthReview(days: Record<string, DayEntry>, keys: string[], s: Settings): MonthReview {
  const reviews = keys.map(k => ({ k, r: dayReview(days[k], s) }));
  const logged = reviews.filter(x => x.r.hasData);
  const rated = reviews.filter(x => x.r.rating !== null);
  const habits = activeHabits(s);

  let best: MonthReview['bestDay'] = null;
  let worst: MonthReview['worstDay'] = null;
  for (const { k, r } of rated) {
    if (!best || r.rating! > best.rating) best = { key: k, rating: r.rating! };
    if (!worst || r.rating! < worst.rating) worst = { key: k, rating: r.rating! };
  }

  const denom = keys.length || 1;
  return {
    daysLogged: logged.length,
    avgRating: round1(avg(rated.map(x => x.r.rating!))),
    avgSleep: round1(avg(reviews.filter(x => x.r.sleepHours !== null).map(x => x.r.sleepHours!))),
    avgKcal: (() => { const a = avg(reviews.filter(x => x.r.kcal > 0).map(x => x.r.kcal)); return a === null ? null : Math.round(a); })(),
    avgHabitPct: Math.round(reviews.reduce((a, x) => a + x.r.habitPct, 0) / denom),
    gymHours: round1(reviews.reduce((a, x) => a + x.r.gymMinutes, 0) / 60) ?? 0,
    gymDays: reviews.filter(x => x.r.gymMinutes > 0 || x.r.exerciseCount > 0).length,
    workHours: round1(reviews.reduce((a, x) => a + x.r.workHours, 0)) ?? 0,
    studyHours: round1(reviews.reduce((a, x) => a + x.r.studyHours, 0)) ?? 0,
    habitStats: habits.map(h => {
      const done = keys.filter(k => days[k]?.habits?.[h.id]).length;
      return { id: h.id, name: h.name, done, pct: Math.round((done / denom) * 100) };
    }),
    bestDay: best,
    worstDay: worst,
  };
}
