import { useEffect, useMemo, useRef, useState } from 'react';
import type { DayEntry, Settings } from '../types';
import type { Dict } from '../i18n';
import { idleLine, moodOf, nudges, type Nudge } from '../lib/buddy';
import { backdrop, petInfo, petOf } from '../lib/pets';
import { PetFace } from './PetFace';
import { Icon } from './ui';

const SNOOZE_MS = 30 * 60 * 1000;
const REMIND_EVERY_MS = 30 * 60 * 1000;

export function Buddy({ day, settings, t, isToday, onAction, onCustomize }: {
  day: DayEntry; settings: Settings; t: Dict; isToday: boolean; onAction: (n: Nudge) => void; onCustomize: () => void;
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

  const pet = petOf(settings);
  const name = petInfo(pet.animal).name[settings.lang];
  return (
    <div className="buddy" data-mood={mood} data-open={open}>
      {open && (
        <div className="bubble" role="status" aria-live="polite">
          <div className="bubble-head">
            <span>{name} · <span className="muted">AI {settings.lang === 'en' ? 'helper' : 'туслах'}</span></span>
            {list.length > 1 && <span className="muted small">{(idx % list.length) + 1}/{list.length}</span>}
            <button className="x" aria-label={t.changePet} title={t.changePet} onClick={onCustomize}>{Icon.palette}</button>
            <button className="x" aria-label={t.later} onClick={() => setOpen(false)}>{Icon.x}</button>
          </div>
          <p>{current ? current.text : idleLine(mood, settings, now)}</p>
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
      <button className="buddy-pet" style={{ background: backdrop(pet.color) }} onClick={tap} aria-label={`${name}: ${list.length}`}>
        <PetFace pet={pet} mood={mood} />
        {!open && list.length > 0 && <span className="badge">{list.length}</span>}
      </button>
    </div>
  );
}
