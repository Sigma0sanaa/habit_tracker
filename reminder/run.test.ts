import { describe, it, expect } from 'vitest';
import { run, type Account, type Deps } from './run';

const now = Date.UTC(2026, 11, 12, 10); // 18:00 in Ulaanbaatar
const account = (uid: string, push: Account['push'] = {}): Account => ({
  uid, settings: { pet: { animal: 'fox', color: '#f08a3c' }, lang: 'mn', reminderHours: 4 },
  push: { tz: 'Asia/Ulaanbaatar', tokens: { phone: { token: `tok-${uid}`, at: 0 } }, ...push },
});
function fake(errors: Record<string, string> = {}) {
  const log = { sent: [] as string[], titles: [] as string[], dropped: [] as string[], marked: [] as string[] };
  const deps: Deps = {
    async send(token, d) { if (errors[token]) return errors[token]; log.sent.push(token); log.titles.push(d.title); },
    async dropToken(uid, device) { log.dropped.push(`${uid}/${device}`); },
    async markSent(uid) { log.marked.push(uid); },
  };
  return { log, deps };
}

describe('reminder run', () => {
  it('reminds quiet accounts, as their pet, and leaves active ones alone', async () => {
    const { log, deps } = fake();
    const r = await run([account('quiet'), account('busy', { lastActivity: now - 60_000 }), { uid: 'none', push: {}, settings: {} }], now, deps);
    expect(log).toEqual({ sent: ['tok-quiet'], titles: ['🦊 Үнэг'], dropped: [], marked: ['quiet'] });
    expect(r).toEqual({ accounts: 3, reminded: 1, dropped: 0, errors: [] });
  });
  it('drops dead tokens without using up a reminder', async () => {
    const { log, deps } = fake({ 'tok-old': 'messaging/registration-token-not-registered' });
    await run([account('old')], now, deps);
    expect(log.dropped).toEqual(['old/phone']);
    expect(log.marked).toEqual([]);
  });
  it('survives a broken account and reveals nothing about it', async () => {
    const { log, deps } = fake({ 'tok-err': 'messaging/internal-error' });
    const r = await run([account('secret-uid', { tz: 'Not/AZone' }), account('err'), account('fine')], now, deps);
    expect(log.sent).toEqual(['tok-fine']);
    expect(r.errors).toEqual(['RangeError', 'messaging/internal-error']);
    expect(JSON.stringify(r)).not.toMatch(/secret-uid|tok-/);
  });
});
