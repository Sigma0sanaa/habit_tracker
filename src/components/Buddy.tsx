import { useEffect, useMemo, useRef, useState } from 'react';
import type { DayEntry, Settings } from '../types';
import type { Dict } from '../i18n';
import { idleLine, moodOf, nudges, type Mood, type Nudge } from '../lib/buddy';
import { Icon } from './ui';

const INK = '#151515';

/** The helper cat, drawn in three moods (worried = floppy ears, calm, happy = sparkles). */
export function CatFace({ mood }: { mood: Mood }) {
  const spikes = (
    <>
      {/* fur tufts on top and cheeks */}
      <path d="M44 40 50 22 57 35 62 18 67 35 74 23 78 40Z" />
      <path d="M30 66 15 68 27 76 16 85 32 87 26 95 41 94ZM92 66 107 68 95 76 106 85 90 87 96 95 81 94Z" />
    </>
  );
  const pointyEars = <path d="M33 52 27 19 54 38ZM89 52 95 19 68 38Z" />;
  const floppyEars = (
    <>
      <path d="M36 44C22 44 14 60 15 82c1 14 5 22 11 22 6 0 8-12 9-26 1-12 4-22 8-28Z" />
      <path d="M86 44c14 0 22 16 21 38-1 14-5 22-11 22-6 0-8-12-9-26-1-12-4-22-8-28Z" />
    </>
  );
  const white = { fill: 'none', stroke: '#fff', strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 122 122" className={`catface ${mood}`} aria-hidden>
      <g className="cat-head" fill={INK} transform={mood === 'happy' ? 'rotate(-9 61 66)' : undefined}>
        {mood === 'worried' ? floppyEars : <g className="ears">{pointyEars}</g>}
        {spikes}
        <ellipse cx="61" cy="66" rx="32" ry="29" />
        <g {...white}>
          {mood === 'happy' && <><path d="M41 64q7-8 14 0M67 64q7-8 14 0" /><path d="M56 78q2.5 3 5 0 2.5 3 5 0" /></>}
          {mood === 'calm' && <><path d="M41 61q7 6 14 0M67 61q7 6 14 0M41 61l-4-2M81 61l4-2" /><path d="M56 77q2.5 3 5 0 2.5 3 5 0" /></>}
          {mood === 'worried' && <><path d="M42 64q6-5 12-1M68 63q6-4 12 1M44 56l8-3M78 56l-8-3" /><path d="M56 80q5-4 10 0" /></>}
        </g>
        {mood === 'happy' && <><circle cx="42" cy="72" r="3.5" fill="#f28fa8" /><circle cx="80" cy="72" r="3.5" fill="#f28fa8" /></>}
        {mood === 'worried' && <path d="M83 67c0 3-1.5 5-3 5s-3-2-3-5 3-6 3-6 3 3 3 6Z" fill="#7cc7ff" />}
      </g>
      {mood === 'happy' && (
        <g fill="#f5c84c" className="sparkles">
          <path d="M104 22l2.4 6.6L113 31l-6.6 2.4L104 40l-2.4-6.6L95 31l6.6-2.4Z" />
          <path d="M16 30l1.6 4.4L22 36l-4.4 1.6L16 42l-1.6-4.4L10 36l4.4-1.6Z" />
          <path d="M108 86l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4Z" />
        </g>
      )}
    </svg>
  );
}

const SNOOZE_MS = 30 * 60 * 1000;
const REMIND_EVERY_MS = 30 * 60 * 1000;

export function Buddy({ day, settings, t, isToday, onAction }: {
  day: DayEntry; settings: Settings; t: Dict; isToday: boolean; onAction: (n: Nudge) => void;
}) {
  const [now, setNow] = useState(() => new Date());
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [snoozed, setSnoozed] = useState<Record<string, number>>({});
  const lastAuto = useRef(0);

  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 60_000); return () => window.clearInterval(id); }, []);

  const list = useMemo(
    () => (isToday ? nudges(day, settings, now).filter(n => !(snoozed[n.id] > now.getTime())) : []),
    [day, settings, now, isToday, snoozed],
  );
  const mood = moodOf(isToday ? list : []);
  const current: Nudge | undefined = list[idx % Math.max(list.length, 1)];
  const topId = list[0]?.id;

  // Pop up by itself on load and then every half hour while something is left to do.
  useEffect(() => {
    if (!topId) return;
    const due = Date.now() - lastAuto.current > REMIND_EVERY_MS;
    if (!due) return;
    const id = window.setTimeout(() => { lastAuto.current = Date.now(); setIdx(0); setOpen(true); }, 1200);
    return () => window.clearTimeout(id);
  }, [topId, now]);

  const tap = () => {
    if (!open) { setOpen(true); return; }
    if (list.length > 1) setIdx(i => (i + 1) % list.length);
  };
  const snooze = (n: Nudge) => { setSnoozed(s => ({ ...s, [n.id]: Date.now() + SNOOZE_MS })); setIdx(0); setOpen(false); };
  const act = (n: Nudge) => { onAction(n); if (n.action.kind === 'open') setOpen(false); };

  const name = settings.lang === 'en' ? 'Meow' : 'Мяу';
  return (
    <div className="buddy" data-mood={mood} data-open={open}>
      {open && (
        <div className="bubble" role="status" aria-live="polite">
          <div className="bubble-head">
            <span>{name} · <span className="muted">AI {settings.lang === 'en' ? 'helper' : 'туслах'}</span></span>
            {list.length > 1 && <span className="muted small">{(idx % list.length) + 1}/{list.length}</span>}
            <button className="x" aria-label={t.later} onClick={() => setOpen(false)}>{Icon.x}</button>
          </div>
          <p>{current ? current.text : idleLine(mood, settings.lang, now)}</p>
          {current && (
            <div className="bubble-actions">
              <button className="btn" onClick={() => act(current)}>
                {current.action.kind === 'water' ? `+${current.action.ml} ${t.ml_} ${t.drink.toLowerCase()}` : t.open}
              </button>
              <button className="btn ghost" onClick={() => snooze(current)}>{t.later}</button>
            </div>
          )}
        </div>
      )}
      <button className="buddy-cat" onClick={tap} aria-label={`${name}: ${list.length}`}>
        <CatFace mood={mood} />
        {!open && list.length > 0 && <span className="badge">{list.length}</span>}
      </button>
    </div>
  );
}
