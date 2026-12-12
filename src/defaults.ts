import type { CatId, Goals, Settings, Theme } from './types';
import { DEFAULT_PET, petOf } from './lib/pets';
import { DEFAULT_REMINDER_HOURS } from './lib/reminder';

export const DEFAULT_DASHBOARD: CatId[] = ['sleep', 'water', 'gym', 'food', 'health', 'habits'];
export const DEFAULT_GOALS: Goals = { waterMl: 2000, sleepH: 8, gymMin: 30, workH: 8, studyH: 2 };

export const THEME_PRESETS: { id: string; name: string; theme: Theme }[] = [
  { id: 'graphite', name: 'Graphite', theme: { bg: '#0f0f10', surface: '#1a1a1c', text: '#e8e8e8', muted: '#8a8a90', accent: '#d4d4d8' } },
  { id: 'carbon', name: 'Carbon', theme: { bg: '#000000', surface: '#141414', text: '#f2f2f2', muted: '#7c7c7c', accent: '#a3e635' } },
  { id: 'slate', name: 'Slate', theme: { bg: '#0d1117', surface: '#161b22', text: '#e6edf3', muted: '#7d8590', accent: '#58a6ff' } },
  { id: 'forest', name: 'Forest', theme: { bg: '#0e1210', surface: '#18201b', text: '#e4ebe6', muted: '#7f8d84', accent: '#7fc8a0' } },
  { id: 'mocha', name: 'Mocha', theme: { bg: '#141110', surface: '#201b19', text: '#efe7e2', muted: '#94877f', accent: '#e0a971' } },
  { id: 'paper', name: 'Paper', theme: { bg: '#f4f3f0', surface: '#ffffff', text: '#1c1c1e', muted: '#7a7a80', accent: '#2f2f33' } },
];

const id = () => Math.random().toString(36).slice(2, 9);
export const newId = id;

export function defaultSettings(): Settings {
  return {
    habits: [
      { id: 'wake', name: 'Эрт босох / Wake up early' },
      { id: 'water', name: '2л ус / Drink 2L water' },
      { id: 'read', name: 'Ном унших / Read 20 min' },
      { id: 'steps', name: '10к алхам / 10k steps' },
      { id: 'nosocial', name: 'Сошиал детокс / Social detox' },
      { id: 'plan', name: 'Маргаашаа төлөвлөх / Plan tomorrow' },
    ],
    meds: [],
    foods: [],
    exercises: [
      'Squat', 'Bench press', 'Deadlift', 'Pull-up', 'Push-up', 'Shoulder press',
      'Barbell row', 'Lat pulldown', 'Biceps curl', 'Triceps pushdown', 'Leg press',
      'Lunges', 'Plank', 'Running', 'Treadmill', 'Cycling', 'Jump rope', 'Stretching',
    ],
    theme: THEME_PRESETS[0].theme,
    lang: 'mn',
    kcalGoal: 2200,
    dashboard: DEFAULT_DASHBOARD,
    goals: DEFAULT_GOALS,
    buddy: true,
    pet: DEFAULT_PET,
    reminderHours: DEFAULT_REMINDER_HOURS,
  };
}

/** Fill missing fields of a stored settings doc with defaults. */
export function withDefaults(s: Partial<Settings> | null): Settings {
  const d = defaultSettings();
  if (!s) return d;
  return { ...d, ...s, theme: { ...d.theme, ...(s.theme ?? {}) }, goals: { ...DEFAULT_GOALS, ...(s.goals ?? {}) }, pet: petOf(s) };
}
