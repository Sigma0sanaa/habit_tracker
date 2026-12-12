import type { CatId, DayEntry, Lang, Settings } from '../types';
import { DEFAULT_GOALS } from '../defaults';
import { petInfo, petOf } from './pets';

/**
 * The helper pet's brain: looks at what is logged today and what time it is,
 * and returns gentle reminders for what is still left, most urgent first.
 * Rule-based on purpose: it works offline and never sends your data anywhere.
 */

export type Mood = 'happy' | 'calm' | 'worried';
export type NudgeAction = { kind: 'water'; ml: number } | { kind: 'open'; cat: CatId };
export interface Nudge { id: string; cat: CatId; text: string; action: NudgeAction; weight: number }

const L = (lang: Lang, mn: string, en: string) => (lang === 'en' ? en : mn);
/** Pick a phrasing that changes every hour but stays stable within it (no flicker on re-render). */
const pick = (opts: string[], now: Date) => opts[(now.getHours() + now.getDate()) % opts.length];

export function nudges(d: DayEntry | undefined, s: Settings, now: Date): Nudge[] {
  const cats = s.dashboard ?? [];
  const on = (c: CatId) => cats.includes(c);
  const lang = s.lang;
  const sound = petInfo(petOf(s).animal).sound[lang];
  const g = { ...DEFAULT_GOALS, ...(s.goals ?? {}) };
  const h = now.getHours() + now.getMinutes() / 60;
  const out: Nudge[] = [];

  if (on('water') && h >= 7) {
    const ml = d?.water?.ml ?? 0;
    // expected pace: spread the goal evenly from 07:00 to 21:00
    const expected = g.waterMl * Math.min(1, (h - 7) / 14);
    const behind = expected - ml;
    if (ml < g.waterMl && behind >= 200) {
      out.push({
        id: 'water', cat: 'water', weight: 50 + behind / 20,
        action: { kind: 'water', ml: 250 },
        text: pick([
          L(lang, `Ус уух цаг боллоо 💧 Өнөөдөр ${ml}/${g.waterMl} мл уусан байна.`, `Time for some water 💧 ${ml}/${g.waterMl} ml so far.`),
          L(lang, `${sound}~ аяга ус уучих уу? Зорилтоосоо ${Math.round(g.waterMl - ml)} мл дутуу байна.`, `${sound}~ a glass of water? ${Math.round(g.waterMl - ml)} ml to go.`),
          L(lang, `Цангаж байна уу? Би бол тийм 🐾 ${ml} мл л уусан байна шүү.`, `Thirsty? I am 🐾 Only ${ml} ml today.`),
        ], now),
      });
    }
  }

  if (on('sleep') && h >= 6 && !d?.health?.sleepHours) {
    out.push({
      id: 'sleep', cat: 'sleep', weight: 40, action: { kind: 'open', cat: 'sleep' },
      text: L(lang, 'Өчигдөр шөнө хэдэн цаг унтсан бэ? Бичээд өгөөч 😴', 'How many hours did you sleep last night? Log it 😴'),
    });
  }

  if (on('health') && h >= 9) {
    const left = s.meds.filter(m => !m.archived && !d?.health?.meds?.[m.id]);
    if (left.length) {
      out.push({
        id: 'meds', cat: 'health', weight: 70, action: { kind: 'open', cat: 'health' },
        text: L(lang, `Эмээ уусан уу? 💊 ${left.map(m => m.name).join(', ')}`, `Did you take your medicine? 💊 ${left.map(m => m.name).join(', ')}`),
      });
    }
  }

  if (on('food') && h >= 13 && !(d?.food?.length)) {
    out.push({
      id: 'food', cat: 'food', weight: 35, action: { kind: 'open', cat: 'food' },
      text: L(lang, 'Өдрийн хоолоо идсэн үү? Юу идсэнээ тэмдэглээрэй 🍲', 'Had lunch? Log what you ate 🍲'),
    });
  }

  if (on('gym') && h >= 15) {
    const min = d?.gym?.minutes ?? 0;
    if (min < g.gymMin) {
      out.push({
        id: 'gym', cat: 'gym', weight: 30 + (h - 15) * 4, action: { kind: 'open', cat: 'gym' },
        text: min
          ? L(lang, `Сайн байна! ${min} мин хөдөлсөн. Зорилт хүртэл ${g.gymMin - min} мин үлдлээ 💪`, `Nice! ${min} min moved. ${g.gymMin - min} min to your goal 💪`)
          : pick([
            L(lang, 'Өнөөдөр дасгал хийгээгүй байна. 15 минут сунгалт хийх үү? 🤸', 'No workout yet today. How about 15 min of stretching? 🤸'),
            L(lang, 'Босоод жаахан алхчих уу? Би ч гэсэн суунгаа залхлаа 🐾', 'Get up and walk a bit? Even I am tired of sitting 🐾'),
          ], now),
      });
    }
  }

  if (on('habits') && h >= 18) {
    const left = s.habits.filter(x => !x.archived && !d?.habits?.[x.id]);
    if (left.length) {
      const first = left[0].name.split(' / ')[lang === 'en' ? 1 : 0] ?? left[0].name;
      out.push({
        id: 'habits', cat: 'habits', weight: 25 + left.length * 3, action: { kind: 'open', cat: 'habits' },
        text: L(lang, `${left.length} дадал үлдлээ — «${first}»-оос эхлэх үү?`, `${left.length} habits left — start with “${first}”?`),
      });
    }
  }

  if (on('mood') && h >= 20.5 && typeof d?.rating !== 'number') {
    out.push({
      id: 'mood', cat: 'mood', weight: 20, action: { kind: 'open', cat: 'mood' },
      text: L(lang, 'Өнөөдөр ямар өдөр байв? Үнэлгээ өгөөд хоёр мөр бичээрэй ✍️', 'How was today? Rate it and jot a line ✍️'),
    });
  }

  if (h >= 23 || h < 4) {
    out.push({
      id: 'bed', cat: 'sleep', weight: 60, action: { kind: 'open', cat: 'sleep' },
      text: L(lang, 'Оройтож байна 🌙 Унтах цаг боллоо, маргааш эрч хүчтэй байя.', 'It’s late 🌙 Time for bed so tomorrow feels great.'),
    });
  }

  return out.sort((a, b) => b.weight - a.weight);
}

export function moodOf(list: Nudge[]): Mood {
  if (list.length === 0) return 'happy';
  return list.length >= 3 ? 'worried' : 'calm';
}

export function idleLine(mood: Mood, s: Settings, now: Date): string {
  const lang = s.lang;
  const sound = petInfo(petOf(s).animal).sound[lang];
  if (mood === 'happy') {
    return pick([
      L(lang, 'Бүгдийг хийчихсэн байна! Чи гоё ✨', 'All caught up! You’re doing great ✨'),
      L(lang, `${sound}~ одоогоор сануулах зүйл алга 🐾`, `${sound}~ nothing to remind you right now 🐾`),
    ], now);
  }
  return L(lang, 'Над дээр дарвал дараагийн сануулгыг хэлнэ 🐾', 'Tap me for the next reminder 🐾');
}
