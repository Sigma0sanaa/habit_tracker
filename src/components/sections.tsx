import { useEffect, useMemo, useRef, useState } from 'react';
import type { DayEntry, Exercise, FoodItem, Lang, Unit } from '../types';
import { useApp, useDebouncedText } from '../store';
import { Check, Icon, LazyInput, Section, Stepper, fmtH } from './ui';
import { BASE_FOODS } from '../data/foods';
import { EXERCISES, MUSCLES, customExercises, searchExercises, type ExerciseHit } from '../data/exercises';
import { kcalFor, proteinFor, totalProtein, gramsFor, num, unitsFor } from '../lib/calories';
import { DEFAULT_GOALS, newId } from '../defaults';
import { hhmm } from '../lib/categories';

type Save = (p: DayEntry) => void;
interface P { day: DayEntry; save: Save }

/** "Монгол / English" → the part for the current language. */
export function label(name: string, lang: Lang) {
  const parts = name.split(' / ');
  if (parts.length < 2) return name;
  return lang === 'en' ? parts.slice(1).join(' / ') : parts[0];
}
export const foodName = (f: FoodItem, lang: Lang) => (lang === 'en' && f.nameEn ? f.nameEn : f.name);

function DebouncedArea({ value, onSave, placeholder, rows }: { value: string; onSave: (v: string) => void; placeholder?: string; rows?: number }) {
  const { text, change, flush } = useDebouncedText(value, onSave);
  return <textarea className="area" maxLength={20000} rows={rows} value={text} placeholder={placeholder} onChange={e => change(e.target.value)} onBlur={flush} />;
}

/* ---------------- habits ---------------- */
export function HabitsSection({ day, save }: P) {
  const { settings, t } = useApp();
  const habits = settings.habits.filter(h => !h.archived);
  const done = habits.filter(h => day.habits?.[h.id]).length;
  return (
    <Section id="habits" defaultOpen icon={Icon.habits} title={t.habits} summary={<><b>{done}</b>/{habits.length}</>}>
      {habits.length === 0 ? <p className="muted small">{t.noHabits}</p> : (
        <div className="checks">
          {habits.map(h => (
            <Check key={h.id} on={!!day.habits?.[h.id]} onClick={() => save({ habits: { [h.id]: !day.habits?.[h.id] } })}>
              {label(h.name, settings.lang)}
            </Check>
          ))}
        </div>
      )}
    </Section>
  );
}

/* ---------------- health ---------------- */
export function HealthSection({ day, save, withSleep = true }: P & { withSleep?: boolean }) {
  const { settings, t } = useApp();
  const meds = settings.meds.filter(m => !m.archived);
  const sleep = day.health?.sleepHours ?? 0;
  const taken = meds.filter(m => day.health?.meds?.[m.id]).length;
  return (
    <Section id="health" icon={Icon.health} title={t.health}
      summary={<>{sleep ? <><b>{fmtH(sleep)}</b>{t.h}</> : '—'}{meds.length > 0 && <> · {taken}/{meds.length} {t.meds.toLowerCase()}</>}</>}>
      {withSleep && (
        <div>
          <span className="label">{t.sleep}</span>
          <Stepper value={sleep} step={0.5} max={16} unit={t.h} format={fmtH}
            onChange={v => save({ health: { sleepHours: v } })} />
        </div>
      )}
      <div>
        <span className="label">{t.meds}</span>
        {meds.length === 0 ? <p className="muted small" style={{ margin: 0 }}>{t.noMeds}</p> : (
          <div className="chips">
            {meds.map(m => {
              const on = !!day.health?.meds?.[m.id];
              return (
                <button key={m.id} className="chip" aria-pressed={on} onClick={() => save({ health: { meds: { [m.id]: !on } } })}>
                  {on && Icon.check}{m.name}{m.dose && <span className="muted" style={{ color: 'inherit', opacity: .7 }}>{m.dose}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div>
        <span className="label">{t.note}</span>
        <DebouncedArea rows={2} value={day.health?.note ?? ''} onSave={v => save({ health: { note: v } })} />
      </div>
    </Section>
  );
}

/* ---------------- sleep ---------------- */
export function SleepSection({ day, save }: P) {
  const { settings, t } = useApp();
  const sleep = day.health?.sleepHours ?? 0;
  const goal = settings.goals?.sleepH ?? DEFAULT_GOALS.sleepH;
  return (
    <Section id="sleep" icon={Icon.sleep} title={t.sleep} summary={sleep ? <><b>{fmtH(sleep)}</b>{t.h}</> : '—'}>
      <div className="row between">
        <Stepper value={sleep} step={0.5} max={16} unit={t.h} format={fmtH} onChange={v => save({ health: { sleepHours: v } })} />
        <span className="muted small">{t.goals}: {fmtH(goal)}{t.h}</span>
      </div>
      <div className="chips">
        {[5, 6, 7, 7.5, 8, 9].map(v => (
          <button key={v} className="chip" aria-pressed={sleep === v} onClick={() => save({ health: { sleepHours: v } })}>{fmtH(v)}{t.h}</button>
        ))}
      </div>
    </Section>
  );
}

/* ---------------- water ---------------- */
export function WaterSection({ day, save }: P) {
  const { settings, t } = useApp();
  const ml = day.water?.ml ?? 0;
  const log = day.water?.log ?? [];
  const goal = settings.goals?.waterMl ?? DEFAULT_GOALS.waterMl;
  const add = (n: number) => save({ water: { ml: ml + n, log: [...log, { at: hhmm(), ml: n }] } });
  const remove = (i: number) => save({ water: { ml: Math.max(0, ml - log[i].ml), log: log.filter((_, j) => j !== i) } });
  const pct = Math.min(100, Math.round((ml / goal) * 100));
  return (
    <Section id="water" icon={Icon.water} title={t.water} summary={ml ? <><b>{ml}</b>{t.ml_}</> : '—'}>
      <div className="glass" style={{ ['--fill' as string]: `${pct}%` }}>
        <div className="glass-v"><b>{ml}</b><span>/ {goal} {t.ml_}</span></div>
        <i />
      </div>
      <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
        {[150, 250, 500].map(n => <button key={n} className="btn ghost" onClick={() => add(n)}>+{n} {t.ml_}</button>)}
      </div>
      {log.length > 0 && (
        <div>
          <span className="label">{t.waterLog}</span>
          <div className="chips">
            {log.map((w, i) => (
              <span key={i} className="chip">{w.at} · {w.ml}{t.ml_}
                <button className="x" style={{ width: 22, height: 22, marginRight: -8 }} aria-label={t.remove} onClick={() => remove(i)}>{Icon.x}</button>
              </span>
            ))}
          </div>
        </div>
      )}
    </Section>
  );
}

/* ---------------- gym ---------------- */
/** Pick a muscle group, then one of its exercises. Searching looks through every group. */
function ExercisePicker({ onPick, onClose }: { onPick: (name: string) => void; onClose: () => void }) {
  const { settings, t } = useApp();
  const [muscle, setMuscle] = useState<ExerciseHit['muscle'] | null>(null);
  const [q, setQ] = useState('');
  const mine = customExercises(settings.exercises);
  const groups: ExerciseHit['muscle'][] = mine.length > 0 ? [...MUSCLES, 'mine'] : MUSCLES;
  const typed = q.trim();
  const hits = searchExercises(q, settings.exercises);
  const inGroup = (m: ExerciseHit['muscle']) => (m === 'mine' ? mine : EXERCISES[m]).map(name => ({ name, muscle: m }));
  const shown: ExerciseHit[] = typed ? hits : muscle ? inGroup(muscle) : [];
  // On a phone the list opens below the fold: bring the picker into view when it changes.
  const box = useRef<HTMLDivElement>(null);
  const searching = typed !== '';
  useEffect(() => { box.current?.scrollIntoView({ block: 'nearest' }); }, [muscle, searching]);
  const exact = hits.some(h => h.name.toLowerCase() === typed.toLowerCase());
  return (
    <div className="picked" ref={box}>
      <div className="row between">
        <span className="label" style={{ margin: 0 }}>{t.pickMuscle}</span>
        <button className="x" aria-label={t.cancel} onClick={onClose}>{Icon.x}</button>
      </div>
      <div className="chips">
        {groups.map(m => (
          <button key={m} className="chip" aria-pressed={!typed && muscle === m} onClick={() => { setMuscle(m); setQ(''); }}>{t.muscles[m]}</button>
        ))}
      </div>
      <input className="field" value={q} placeholder={t.searchExercise} aria-label={t.searchExercise} onChange={e => setQ(e.target.value)} />
      {(shown.length > 0 || typed) && (
        <div className="suggest" key={typed || muscle} style={{ marginTop: 0 }}>
          {shown.map(e => (
            <button key={e.name} onClick={() => onPick(e.name)}>
              <span>{e.name}</span>
              {typed && <span className="muted small">{t.muscles[e.muscle]}</span>}
            </button>
          ))}
          {typed && !exact && <button onClick={() => onPick(typed)}><span>+ «{typed}»</span><span className="muted small">{t.add}</span></button>}
        </div>
      )}
    </div>
  );
}

export function GymSection({ day, save }: P) {
  const { t } = useApp();
  const [picking, setPicking] = useState(false);
  const minutes = day.gym?.minutes ?? 0;
  const list = day.gym?.exercises ?? [];
  const setList = (next: Exercise[]) => save({ gym: { exercises: next } });
  const patchEx = (i: number, p: Partial<Exercise>) => setList(list.map((e, j) => (j === i ? { ...e, ...p } : e)));
  const fmtMin = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` : String(m));
  return (
    <Section id="gym" icon={Icon.gym} title={t.gym}
      summary={minutes || list.length ? <><b>{minutes}</b>{t.min}{list.length > 0 && <> · {list.length}</>}</> : '—'}>
      <div>
        <span className="label">{t.totalTime}</span>
        <Stepper value={minutes} step={15} max={600} unit={minutes >= 60 ? t.h : t.min} format={fmtMin}
          onChange={v => save({ gym: { minutes: v } })} />
      </div>
      <div className="items">
        {list.map((e, i) => (
          <div className="ex" key={i}>
            <LazyInput className="nm-in" value={e.name} placeholder={t.exName}
              onCommit={v => patchEx(i, { name: v.trim() })} />
            <button className="x" aria-label={t.remove} onClick={() => setList(list.filter((_, j) => j !== i))}>{Icon.x}</button>
            <div className="nums">
              <label><LazyInput className="field num" inputMode="numeric" value={e.sets} onCommit={v => patchEx(i, { sets: num(v) })} />{t.sets}</label>
              <label><LazyInput className="field num" inputMode="numeric" value={e.reps} onCommit={v => patchEx(i, { reps: num(v) })} />{t.reps}</label>
              <label><LazyInput className="field num" inputMode="decimal" value={e.weightKg} onCommit={v => patchEx(i, { weightKg: num(v) })} />{t.kg}</label>
              <label><LazyInput className="field num" inputMode="numeric" value={e.minutes} onCommit={v => patchEx(i, { minutes: num(v) })} />{t.min}</label>
            </div>
          </div>
        ))}
        {picking
          ? <ExercisePicker onClose={() => setPicking(false)} onPick={name => { setList([...list, { name }]); setPicking(false); }} />
          : <button className="btn ghost" onClick={() => setPicking(true)}>+ {t.addExercise}</button>}
      </div>
    </Section>
  );
}

/* ---------------- food ---------------- */
export function FoodSection({ day, save }: P) {
  const { settings, t } = useApp();
  const lang = settings.lang;
  const logs = day.food ?? [];
  const total = logs.reduce((a, f) => a + (f.kcal || 0), 0);
  const protein = totalProtein(logs);
  const goal = settings.kcalGoal || 0;
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<FoodItem | null>(null);
  const [amount, setAmount] = useState('1');
  const [unit, setUnit] = useState<Unit>('g');

  const all = useMemo(() => [...settings.foods, ...BASE_FOODS], [settings.foods]);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return all.filter(f => f.name.toLowerCase().includes(s) || f.nameEn?.toLowerCase().includes(s)).slice(0, 8);
  }, [q, all]);

  const pick = (f: FoodItem) => {
    const u = unitsFor(f)[0];
    setPicked(f); setUnit(u); setAmount(u === 'g' ? '100' : '1'); setQ('');
  };
  const add = () => {
    if (!picked) return;
    const a = num(amount);
    if (!a) return;
    save({ food: [...logs, { id: newId(), foodId: picked.id, name: foodName(picked, lang), amount: a, unit, grams: Math.round(gramsFor(picked, a, unit)), kcal: kcalFor(picked, a, unit), protein: proteinFor(picked, a, unit), at: hhmm() }] });
    setPicked(null);
  };
  const preview = picked ? kcalFor(picked, num(amount), unit) : 0;
  const previewProtein = picked ? proteinFor(picked, num(amount), unit) : undefined;

  return (
    <Section id="food" icon={Icon.food} title={t.food} summary={total ? <><b>{total}</b> {t.kcal}</> : '—'}>
      {goal > 0 && (
        <div>
          <div className="row between small"><span className="muted">{t.totalKcal}</span><span>{total} / {goal} {t.kcal}</span></div>
          <div className={`kbar ${total > goal ? 'over' : ''}`} style={{ marginTop: 6 }}><i style={{ width: `${Math.min(100, (total / goal) * 100)}%` }} /></div>
        </div>
      )}
      {logs.length > 0 && <div className="row between small"><span className="muted">{t.protein}</span><span>{protein} {t.g}</span></div>}
      {logs.length === 0 ? <p className="muted small" style={{ margin: 0 }}>{t.noFood}</p> : (
        <div className="items">
          {logs.map(f => (
            <div className="item" key={f.id}>
              <span className="nm">{f.name} <span className="muted small">{f.amount} {t[f.unit]}{f.unit !== 'g' && ` · ${f.grams}${t.g}`}</span></span>
              {f.protein !== undefined && <span className="muted small">{t.protein.toLowerCase()} {f.protein}{t.g}</span>}
              <span className="kc">{f.kcal}</span>
              <button className="x" aria-label={t.remove} onClick={() => save({ food: logs.filter(x => x.id !== f.id) })}>{Icon.x}</button>
            </div>
          ))}
        </div>
      )}
      {picked ? (
        <div className="picked">
          <div className="row between"><b style={{ fontWeight: 500 }}>{foodName(picked, lang)}</b><button className="x" onClick={() => setPicked(null)} aria-label={t.remove}>{Icon.x}</button></div>
          <div className="row">
            <input className="field num" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} autoFocus
              onKeyDown={e => e.key === 'Enter' && add()} aria-label={t.amount} />
            <div className="seg">
              {unitsFor(picked).map(u => (
                <button key={u} aria-pressed={unit === u} onClick={() => { setUnit(u); setAmount(u === 'g' ? '100' : '1'); }}>{t[u]}</button>
              ))}
            </div>
          </div>
          <div className="row between">
            <span className="muted small">≈ <span style={{ color: 'var(--text)', fontFamily: 'var(--display)', fontSize: 16 }}>{preview}</span> {t.kcal}{previewProtein !== undefined && ` · ${t.protein.toLowerCase()} ${previewProtein}${t.g}`}</span>
            <button className="btn" onClick={add} disabled={!num(amount)}>{t.addFood}</button>
          </div>
        </div>
      ) : (
        <div>
          <input className="field" value={q} onChange={e => setQ(e.target.value)} placeholder={t.searchFood} />
          {matches.length > 0 && (
            <div className="suggest">
              {matches.map(f => (
                <button key={f.id} onClick={() => pick(f)}>
                  <span>{foodName(f, lang)}</span>
                  <span className="muted small">{f.gramsPerPcs ? `${Math.round(f.kcalPer100g * f.gramsPerPcs / 100)} / ${t.pcs}` : `${f.kcalPer100g} / 100${t.g}`}</span>
                </button>
              ))}
            </div>
          )}
          {q.trim() && matches.length === 0 && <p className="muted small">{t.customFood}</p>}
        </div>
      )}
    </Section>
  );
}

/* ---------------- work / study ---------------- */
export function WorkSection({ day, save }: P) {
  const { t } = useApp();
  const h = day.work?.hours ?? 0;
  return (
    <Section id="work" icon={Icon.work} title={t.work} summary={h ? <><b>{fmtH(h)}</b>{t.h}</> : '—'}>
      <Stepper value={h} step={0.5} max={24} unit={t.h} format={fmtH} onChange={v => save({ work: { hours: v } })} />
      <div>
        <span className="label">{t.whatDone}</span>
        <DebouncedArea rows={2} value={day.work?.note ?? ''} onSave={v => save({ work: { note: v } })} />
      </div>
    </Section>
  );
}

export function StudySection({ day, save }: P) {
  const { t } = useApp();
  const h = day.study?.hours ?? 0;
  return (
    <Section id="study" icon={Icon.study} title={t.study}
      summary={h ? <><b>{fmtH(h)}</b>{t.h}{day.study?.subject && <> · {day.study.subject}</>}</> : '—'}>
      <Stepper value={h} step={0.5} max={24} unit={t.h} format={fmtH} onChange={v => save({ study: { hours: v } })} />
      <div>
        <span className="label">{t.subject}</span>
        <LazyInput maxLength={1000} value={day.study?.subject ?? ''} onCommit={v => save({ study: { subject: v.trim() } })} />
      </div>
      <div>
        <span className="label">{t.whatDone}</span>
        <DebouncedArea rows={2} value={day.study?.note ?? ''} onSave={v => save({ study: { note: v } })} />
      </div>
    </Section>
  );
}

/* ---------------- rating + journal ---------------- */
export function RatingBlock({ day, save }: P) {
  const { t } = useApp();
  const r = typeof day.rating === 'number' ? day.rating : null;
  return (
    <div className="rating">
      <div className="row between" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2>{t.rating}</h2>
          <span className="muted small">{t.ratingHint}</span>
        </div>
        <div className="big-rating">{r ?? '—'}<small>/10</small></div>
      </div>
      <div className="scale" role="radiogroup" aria-label={t.rating}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
          <button key={n} role="radio" aria-checked={r === n} data-on={r !== null && n <= r} data-sel={r === n}
            style={{ height: 22 + n * 4.4 }} onClick={() => save({ rating: r === n ? null : n })}>{n}</button>
        ))}
      </div>
      <span className="label">{t.journal}</span>
      <DebouncedArea rows={5} value={day.journal ?? ''} onSave={v => save({ journal: v })} placeholder={t.journalPh} />
    </div>
  );
}
