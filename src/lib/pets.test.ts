import { describe, it, expect } from 'vitest';
import { DEFAULT_PET, PET_COLORS, backdrop, luminance, petOf } from './pets';
import { withDefaults } from '../defaults';
import { nudges, idleLine } from './buddy';
import { localClock, nextSent, reminderText, shouldRemind, type PushDoc } from './reminder';

describe('pets', () => {
  it('falls back for missing or unknown values', () => {
    expect(petOf({})).toEqual(DEFAULT_PET);
    expect(petOf({ pet: { animal: 'dragon' as never, color: 'red' } })).toEqual(DEFAULT_PET);
    expect(petOf({ pet: { animal: 'fox' } })).toEqual({ animal: 'fox', color: DEFAULT_PET.color });
    expect(withDefaults({ lang: 'en' }).pet).toEqual(DEFAULT_PET);
  });
  it('keeps the face readable on any color', () => {
    const contrast = (a: string, b: string) => {
      const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
      return (x + 0.05) / (y + 0.05);
    };
    const greys = Array.from({ length: 256 }, (_, i) => '#' + i.toString(16).padStart(2, '0').repeat(3));
    for (const c of [...greys, ...PET_COLORS.map(p => p.hex), '#ff0000', '#00ff00', '#0000ff']) {
      expect(contrast(c, backdrop(c)), c).toBeGreaterThan(3);
    }
  });
  it('speaks in its own voice', () => {
    const dog = withDefaults({ pet: { animal: 'dog', color: '#ffffff' } });
    const said = Array.from({ length: 24 }, (_, h) => {
      const at = new Date(2026, 11, 12, h);
      return [...nudges({}, dog, at).map(n => n.text), idleLine('happy', dog, at)].join();
    }).join();
    expect(said).toContain('Хав хав');
    expect(said).not.toContain('Мяу');
  });
});

describe('reminders', () => {
  const tz = 'Asia/Ulaanbaatar'; // UTC+8
  const at = (h: number, m = 0, d = 12) => Date.UTC(2026, 11, d, h - 8, m);
  const doc = (p: Partial<PushDoc> = {}): PushDoc => ({ tz, tokens: { a: { token: 't', at: 0 } }, ...p });

  it('reads the local clock', () => {
    expect(localClock(at(0, 5), tz)).toEqual({ day: '2026-12-12', minutes: 5 });
    expect(localClock(at(23, 59), tz)).toEqual({ day: '2026-12-12', minutes: 1439 });
  });
  it('waits the chosen number of hours after the last entry', () => {
    const p = doc({ lastActivity: at(12) });
    expect(shouldRemind(p, 4, at(15))).toBe(false);
    expect(shouldRemind(p, 4, at(16))).toBe(true);
    expect(shouldRemind(p, 2, at(14))).toBe(true);
    expect(shouldRemind(p, undefined, at(15))).toBe(false);
  });
  it('does not count the night', () => {
    const p = doc({ lastActivity: at(21, 0, 11) });
    expect(shouldRemind(p, 4, at(9, 30))).toBe(false);
    expect(shouldRemind(p, 4, at(13))).toBe(true);
  });
  it('stays quiet outside 09:00–22:00', () => {
    const p = doc({ lastActivity: at(1, 0, 10) });
    expect(shouldRemind(p, 2, at(8, 59))).toBe(false);
    expect(shouldRemind(p, 2, at(21, 59))).toBe(true);
    expect(shouldRemind(p, 2, at(22))).toBe(false);
  });
  it('sends at most three a day, spaced out, and starts again the next day', () => {
    const runs = (hours: number, days: number) => {
      let p = doc(); const times: string[] = [];
      for (let t = at(0, 7); t < at(0, 0, 12 + days); t += 30 * 60_000) {
        if (shouldRemind(p, hours, t)) { times.push(new Date(t + 8 * 3600_000).toISOString().slice(8, 16)); p = { ...p, sent: nextSent(p, t) }; }
      }
      return times;
    };
    expect(runs(4, 2)).toEqual(['12T13:07', '12T17:07', '12T21:07', '13T13:07', '13T17:07', '13T21:07']);
    expect(runs(2, 1)).toHaveLength(3);
  });
  it('needs a registered device', () => {
    expect(shouldRemind({ tz, lastActivity: 0 }, 4, at(18))).toBe(false);
    expect(shouldRemind(doc({ tokens: {} }), 4, at(18))).toBe(false);
  });
  it('is not muted by a clock that runs ahead', () => {
    expect(shouldRemind(doc({ lastActivity: at(12, 0, 30) }), 4, at(18))).toBe(true);
  });
  it('is signed by the chosen pet', () => {
    expect(reminderText({ pet: { animal: 'bunny' }, lang: 'mn' }, 0).title).toBe('🐰 Туулай');
    expect(reminderText({}, 1).body).toMatch(/^Мяу! /);
  });
});
