import type { DayEntry, Settings } from '../types';
import { deepMerge, type Repo, type AppUser } from './types';

/** localStorage-backed repo, used when Firebase is not configured. */
export function createLocalRepo(storage: Storage = localStorage): Repo {
  const PREFIX = 'ht:';
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach(l => l());
  const read = <T>(k: string): T | null => {
    const raw = storage.getItem(PREFIX + k);
    return raw ? (JSON.parse(raw) as T) : null;
  };
  const write = (k: string, v: unknown) => { storage.setItem(PREFIX + k, JSON.stringify(v)); notify(); };
  const sub = (fn: () => void) => { listeners.add(fn); fn(); return () => { listeners.delete(fn); }; };
  const user: AppUser = { uid: 'local', name: 'Local' };

  return {
    mode: 'local',
    onUser(cb) { cb(user); return () => {}; },
    async signInGoogle() {},
    async signInEmail() {},
    async resetPassword() {},
    async signOut() {},
    onProblem() { return () => {}; },
    async exportData(uid) {
      const days: Record<string, DayEntry> = {};
      const pre = `${PREFIX}${uid}:day:`;
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i)!;
        if (k.startsWith(pre)) days[k.slice(pre.length)] = JSON.parse(storage.getItem(k)!);
      }
      return { settings: read<Partial<Settings>>(`${uid}:settings`), days };
    },
    needsPassword() { return false; },
    async deleteAccount() {}, // there is no account; the settings page does not offer it
    watchSettings(uid, cb) { return sub(() => cb(read<Partial<Settings>>(`${uid}:settings`))); },
    async saveSettings(uid, patch) {
      write(`${uid}:settings`, { ...(read<object>(`${uid}:settings`) ?? {}), ...patch });
    },
    watchDay(uid, key, cb) { return sub(() => cb(read<DayEntry>(`${uid}:day:${key}`) ?? {})); },
    async saveDay(uid, key, patch) {
      write(`${uid}:day:${key}`, deepMerge(read<DayEntry>(`${uid}:day:${key}`) ?? {}, patch));
    },
    watchRange(uid, from, to, cb) {
      return sub(() => {
        const out: Record<string, DayEntry> = {};
        const pre = `${PREFIX}${uid}:day:`;
        for (let i = 0; i < storage.length; i++) {
          const k = storage.key(i)!;
          if (!k.startsWith(pre)) continue;
          const key = k.slice(pre.length);
          if (key >= from && key <= to) out[key] = JSON.parse(storage.getItem(k)!);
        }
        cb(out);
      });
    },
  };
}
