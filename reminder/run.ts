import { nextSent, reminderText, shouldRemind, type PushDoc } from '../src/lib/reminder.ts';
import type { Settings } from '../src/types.ts';

export interface Account { uid: string; push: PushDoc; settings: Partial<Settings> }
export interface Deps {
  /** Error code when a token was rejected, undefined when delivered. */
  send(token: string, data: { title: string; body: string }): Promise<string | undefined>;
  dropToken(uid: string, device: string): Promise<void>;
  markSent(uid: string, sent: NonNullable<PushDoc['sent']>): Promise<void>;
}

const GONE = 'messaging/registration-token-not-registered';

/**
 * One pass over every account. The repo is public and so are its Actions logs:
 * report counts and error codes only, never uids, tokens or messages.
 */
export async function run(accounts: Account[], now: number, deps: Deps) {
  const result = { accounts: accounts.length, reminded: 0, dropped: 0, errors: [] as string[] };
  for (const { uid, push, settings } of accounts) {
    try {
      if (!shouldRemind(push, settings.reminderHours, now)) continue;
      const text = reminderText(settings, push.sent?.count ?? 0);
      let delivered = false;
      for (const [device, { token }] of Object.entries(push.tokens ?? {})) {
        const error = await deps.send(token, text);
        if (!error) delivered = true;
        else if (error === GONE) { await deps.dropToken(uid, device); result.dropped++; }
        else result.errors.push(error);
      }
      // Only a delivered reminder counts toward the daily limit.
      if (delivered) { await deps.markSent(uid, nextSent(push, now)); result.reminded++; }
    } catch (e) {
      // One broken account must not stop the others.
      result.errors.push((e as { code?: string }).code?.toString() ?? (e as Error).name);
    }
  }
  return result;
}
