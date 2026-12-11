import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { DayEntry, Settings, Theme } from './types';
import type { AppUser, Repo } from './repo/types';
import { getRepo } from './repo';
import { withDefaults } from './defaults';
import { DICTS, type Dict } from './i18n';

interface Ctx {
  repo: Repo;
  user: AppUser;
  settings: Settings;
  saveSettings: (patch: Partial<Settings>) => void;
  t: Dict;
}

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp outside provider');
  return c;
};

export function applyTheme(t: Theme) {
  const r = document.documentElement.style;
  r.setProperty('--bg', t.bg);
  r.setProperty('--surface', t.surface);
  r.setProperty('--text', t.text);
  r.setProperty('--muted', t.muted);
  r.setProperty('--accent', t.accent);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bg);
  // light backgrounds (e.g. Paper) need light native controls
  const hex = t.bg.replace('#', '');
  const lum = parseInt(hex.slice(0, 2), 16) * 0.299 + parseInt(hex.slice(2, 4), 16) * 0.587 + parseInt(hex.slice(4, 6), 16) * 0.114;
  r.setProperty('color-scheme', lum > 140 ? 'light' : 'dark');
}

/** Boot: resolve repo + auth; render `login` while signed out. */
export function AppProvider({ children, login, loading }: { children: ReactNode; login: (repo: Repo) => ReactNode; loading: ReactNode }) {
  const [repo, setRepo] = useState<Repo | null>(null);
  const [user, setUser] = useState<AppUser | null | undefined>(undefined);
  const [raw, setRaw] = useState<Partial<Settings> | null | undefined>(undefined);

  useEffect(() => { getRepo().then(setRepo); }, []);
  useEffect(() => repo?.onUser(setUser), [repo]);
  useEffect(() => {
    if (!repo || !user) return;
    setRaw(undefined);
    return repo.watchSettings(user.uid, setRaw);
  }, [repo, user]);

  const settings = useMemo(() => withDefaults(raw ?? null), [raw]);
  useEffect(() => {
    applyTheme(settings.theme);
    document.documentElement.lang = settings.lang;
    localStorage.setItem('ht:lang', settings.lang); // login screen remembers the language
  }, [settings.theme, settings.lang]);

  if (!repo || user === undefined) return <>{loading}</>;
  if (!user) return <>{login(repo)}</>;
  if (raw === undefined) return <>{loading}</>;

  const value: Ctx = {
    repo, user, settings, t: DICTS[settings.lang],
    saveSettings: patch => { repo.saveSettings(user.uid, patch); },
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useDay(key: string) {
  const { repo, user } = useApp();
  const [day, setDay] = useState<DayEntry>({});
  useEffect(() => { setDay({}); return repo.watchDay(user.uid, key, setDay); }, [repo, user.uid, key]);
  const save = (patch: DayEntry) => { repo.saveDay(user.uid, key, patch); };
  return [day, save] as const;
}

export function useRange(from: string, to: string) {
  const { repo, user } = useApp();
  const [days, setDays] = useState<Record<string, DayEntry>>({});
  useEffect(() => repo.watchRange(user.uid, from, to, setDays), [repo, user.uid, from, to]);
  return days;
}

/** Local text state that saves after the user pauses typing (and on blur). */
export function useDebouncedText(value: string, onSave: (v: string) => void, delay = 700) {
  // Mount this per day (key by day) so pending text always saves to its own day.
  const [text, setText] = useState(value);
  const dirty = useRef(false);
  const timer = useRef<number>();
  const latest = useRef({ text, onSave });
  latest.current = { text, onSave };
  useEffect(() => { if (!dirty.current) setText(value); }, [value]);
  const flush = () => {
    window.clearTimeout(timer.current);
    if (dirty.current) { dirty.current = false; latest.current.onSave(latest.current.text); }
  };
  useEffect(() => flush, []); // save pending text on unmount
  const change = (v: string) => {
    setText(v); latest.current.text = v; dirty.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, delay);
  };
  return { text, change, flush };
}
