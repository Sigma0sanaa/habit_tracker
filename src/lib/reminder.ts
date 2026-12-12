import type { Pet, Lang } from '../types';
import { petInfo, petOf } from './pets.ts';

/**
 * Decides when the pet pings the phone. Pure and shared with reminder/send.ts,
 * which runs it in plain Node, so imports here need their .ts extension.
 */

export const REMINDER_HOURS = [2, 4, 6] as const;
export const DEFAULT_REMINDER_HOURS = 4;
export const MAX_PER_DAY = 3;
const FROM_MIN = 9 * 60;
const TO_MIN = 22 * 60;
const MIN = 60_000;
/** The cron drifts by a few minutes; without slack a reminder would slip a whole run. */
const SLACK = 10 * MIN;

/** users/{uid}/meta/push. Times are epoch milliseconds. */
export interface PushDoc {
  tokens?: Record<string, { token: string; at: number }>;
  tz?: string;
  lastActivity?: number;
  sent?: { day: string; count: number; at: number };
}

export function localClock(now: number, tz: string): { day: string; minutes: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(now).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

/** Throws on an invalid timezone. */
export function shouldRemind(p: PushDoc, hours: number | undefined, now: number): boolean {
  if (!Object.keys(p.tokens ?? {}).length) return false;
  const { day, minutes } = localClock(now, p.tz ?? 'Asia/Ulaanbaatar');
  if (minutes < FROM_MIN || minutes >= TO_MIN) return false;
  if (p.sent?.day === day && p.sent.count >= MAX_PER_DAY) return false;
  // A device clock running ahead must not mute reminders, so ignore entries "from the future".
  const last = p.lastActivity ?? 0;
  const active = last > now + SLACK ? 0 : last;
  // Nights don't count: waiting starts at 09:00 at the earliest.
  const since = Math.max(now - (minutes - FROM_MIN) * MIN, active, p.sent?.at ?? 0);
  return now - since >= (hours ?? DEFAULT_REMINDER_HOURS) * 60 * MIN - SLACK;
}

export function nextSent(p: PushDoc, now: number): NonNullable<PushDoc['sent']> {
  const { day } = localClock(now, p.tz ?? 'Asia/Ulaanbaatar');
  return { day, count: p.sent?.day === day ? p.sent.count + 1 : 1, at: now };
}

export function reminderText(s: { pet?: Partial<Pet>; lang?: Lang }, seed: number): { title: string; body: string } {
  const lang: Lang = s.lang === 'en' ? 'en' : 'mn';
  const pet = petInfo(petOf(s).animal);
  const lines = lang === 'en'
    ? ['I haven’t heard from you in a while. How is your day going?', 'Got a minute? Let’s log your day so far.', 'Water, food, a walk? Tell me what you’ve done today.']
    : ['Чамаас сураг гарахгүй удлаа. Өдөр чинь ямар байна?', 'Нэг минут байна уу? Өдрийн явцаа оруулчихъя.', 'Ус, хоол, алхалт? Өнөөдөр юу хийснээ надад хэлээрэй.'];
  return { title: `${pet.emoji} ${pet.name[lang]}`, body: `${pet.sound[lang]}! ${lines[seed % lines.length]}` };
}
