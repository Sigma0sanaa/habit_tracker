import type { DayEntry, Settings } from '../types';

export type Unsub = () => void;
export interface AppUser { uid: string; name?: string | null; email?: string | null; photo?: string | null }

/** Phone reminders for this device. */
export interface PushApi {
  enable(uid: string): Promise<void>;
  /** Keep an enabled device's registration current; does nothing otherwise. */
  refresh(uid: string): Promise<void>;
  disable(uid: string): Promise<void>;
}

export interface ExportedData { settings: Partial<Settings> | null; days: Record<string, DayEntry> }
/** load: something could not be read. save: an entry was rejected. Being offline is neither; entries wait and sync later. */
export type Problem = 'load' | 'save';

export interface Repo {
  mode: 'local' | 'firebase';
  push?: PushApi; // needs a server, so absent in local mode
  onUser(cb: (u: AppUser | null) => void): Unsub;
  signInGoogle(): Promise<void>;
  signInEmail(email: string, password: string, create: boolean): Promise<void>;
  /** Emails a link for choosing a new password. */
  resetPassword(email: string): Promise<void>;
  signOut(): Promise<void>;
  onProblem(cb: (p: Problem) => void): Unsub;
  exportData(uid: string): Promise<ExportedData>;
  /** True when deleting the account needs the password typed again; Google accounts confirm in a Google window. */
  needsPassword(): boolean;
  /** Confirms who is asking, then removes every entry, the account and this device's copy. The page must reload afterwards. */
  deleteAccount(password: string): Promise<void>;
  watchSettings(uid: string, cb: (s: Partial<Settings> | null) => void): Unsub;
  /** Shallow-replaces the given top-level settings fields. */
  saveSettings(uid: string, patch: Partial<Settings>): Promise<void>;
  watchDay(uid: string, key: string, cb: (d: DayEntry) => void): Unsub;
  /** Deep-merges objects; arrays and primitives replace. */
  saveDay(uid: string, key: string, patch: DayEntry): Promise<void>;
  watchRange(uid: string, from: string, to: string, cb: (days: Record<string, DayEntry>) => void): Unsub;
}

export function deepMerge<T>(base: T, patch: Partial<T>): T {
  const out: any = Array.isArray(base) ? [...(base as any)] : { ...(base as any) };
  for (const [k, v] of Object.entries(patch as any)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
      out[k] = deepMerge(out[k], v);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}
