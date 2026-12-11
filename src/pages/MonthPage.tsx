import { useEffect, useMemo, useRef, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp, useRange } from '../store';
import { monthDays, parseYmd, today } from '../lib/dates';
import { dayReview, monthReview } from '../lib/review';
import { Icon, fmtH } from '../components/ui';
import { label } from '../components/sections';

export function MonthPage({ openDay }: { openDay: (key: string) => void }) {
  const { settings, t, repo, user } = useApp();
  const now = parseYmd(today());
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const keys = useMemo(() => monthDays(ym.y, ym.m), [ym]);
  const days = useRange(keys[0], keys[keys.length - 1]);
  const todayKey = today();
  const pastKeys = keys.filter(k => k <= todayKey);
  const review = monthReview(days, pastKeys, settings);
  const habits = settings.habits.filter(h => !h.archived);
  const lang = settings.lang;

  const shift = (n: number) => setYm(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const isCurrent = ym.y === now.getFullYear() && ym.m === now.getMonth();

  // On phones the grid scrolls sideways: bring today's column into view.
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = gridRef.current?.querySelector<HTMLElement>('th.today');
    const wrap = gridRef.current;
    if (el && wrap) wrap.scrollLeft = Math.max(0, el.offsetLeft - wrap.clientWidth / 2);
  }, [ym, habits.length]);

  const series = keys.map(k => {
    const r = dayReview(days[k], settings);
    return { day: parseYmd(k).getDate(), key: k, pct: k <= todayKey ? r.habitPct : null, rating: r.rating, sleep: r.sleepHours, kcal: r.kcal || null };
  });

  const toggle = (k: string, id: string) => repo.saveDay(user.uid, k, { habits: { [id]: !days[k]?.habits?.[id] } });

  const axis = { stroke: 'var(--muted)', fontSize: 11, tickLine: false, axisLine: false } as const;
  const tip = { contentStyle: { background: 'var(--bg)', border: '1px solid var(--line-strong)', borderRadius: 8, fontSize: 13 }, labelStyle: { color: 'var(--muted)' }, cursor: { fill: 'var(--line)' } };

  return (
    <div className="page wide">
      <header className="monthhead">
        <h1>{t.months[ym.m]}<small>{ym.y}</small></h1>
        <div className="arrows">
          <button className="iconbtn" aria-label="prev" onClick={() => shift(-1)}>{Icon.left}</button>
          <button className="iconbtn" aria-label="next" disabled={isCurrent} onClick={() => shift(1)}>{Icon.right}</button>
        </div>
      </header>

      <div className="panel">
        <h3>{t.habitGrid}</h3>
        {habits.length === 0 ? <p className="muted small">{t.noHabits}</p> : (
          <div className="grid-wrap" ref={gridRef}>
            <table className="hgrid">
              <thead>
                <tr>
                  <th className="hn" />
                  {keys.map(k => {
                    const d = parseYmd(k);
                    return <th key={k} className={k === todayKey ? 'today' : ''} title={k}>
                      <button className="linkbtn" style={{ textDecoration: 'none', color: 'inherit', fontWeight: 'inherit' }} onClick={() => openDay(k)}>{d.getDate()}</button>
                    </th>;
                  })}
                </tr>
                <tr>
                  <th className="hn" />
                  {keys.map(k => <th key={k} style={{ fontSize: 10 }}>{t.weekdays[parseYmd(k).getDay()]}</th>)}
                </tr>
              </thead>
              <tbody>
                {habits.map(h => (
                  <tr key={h.id}>
                    <th className="hn" title={label(h.name, lang)}>{label(h.name, lang)}</th>
                    {keys.map(k => (
                      <td key={k}>
                        <button className="dot" data-on={!!days[k]?.habits?.[h.id]} data-future={k > todayKey} disabled={k > todayKey}
                          aria-label={`${label(h.name, lang)} ${k}`} onClick={() => toggle(k, h.id)}><i /></button>
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="pct">
                  <th className="hn muted small">%</th>
                  {series.map(s => <td key={s.key}>{s.pct === null ? '' : s.pct}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="cols">
        <div className="panel">
          <h3>{t.dailyCompletion}</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={series} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="day" {...axis} interval={2} />
              <YAxis domain={[0, 100]} {...axis} ticks={[0, 50, 100]} />
              <Tooltip {...tip} formatter={(v: any) => [`${v}%`, t.habitsDone]} />
              <Bar dataKey="pct" fill="var(--accent)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h3>{t.ratingSleep}</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={series} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="day" {...axis} interval={2} />
              <YAxis domain={[0, 12]} {...axis} ticks={[0, 4, 8, 12]} />
              <Tooltip {...tip} />
              <Line type="monotone" dataKey="rating" name={t.rating} stroke="var(--accent)" strokeWidth={2} dot={{ r: 2.5 }} connectNulls />
              <Line type="monotone" dataKey="sleep" name={t.sleep} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="4 3" dot={false} connectNulls />
            </LineChart>
          </ResponsiveContainer>
          <div className="row small muted" style={{ gap: 16, marginTop: 6 }}>
            <span className="row" style={{ gap: 6 }}><i style={{ width: 14, height: 2, background: 'var(--accent)' }} />{t.rating}</span>
            <span className="row" style={{ gap: 6 }}><i style={{ width: 14, height: 0, borderTop: '2px dashed var(--muted)' }} />{t.sleep} ({t.h})</span>
          </div>
        </div>
        <div className="panel">
          <h3>{t.calories}</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={series} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="day" {...axis} interval={2} />
              <YAxis {...axis} />
              <Tooltip {...tip} formatter={(v: any) => [`${v} ${t.kcal}`, t.calories]} />
              <Bar dataKey="kcal" fill="var(--muted)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h3>{t.perHabit}</h3>
          <div className="hbars">
            {review.habitStats.map(h => (
              <div className="hbar" key={h.id}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label(h.name, lang)}</span>
                <span className="p">{h.pct}%</span>
                <div className="bar"><i style={{ width: `${h.pct}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="review">
        <h2>{t.monthReview}</h2>
        <div className="stats">
          {([
            [t.daysLogged, <>{review.daysLogged}<small>/{pastKeys.length}</small></>],
            [t.avgRating, review.avgRating !== null ? <>{review.avgRating}<small>/10</small></> : '—'],
            [t.avgSleep, review.avgSleep !== null ? <>{fmtH(review.avgSleep)}<small>{t.h}</small></> : '—'],
            [t.habitsDone, <>{review.avgHabitPct}<small>%</small></>],
            [t.avgKcal, review.avgKcal !== null ? <>{review.avgKcal}<small>{t.kcal}</small></> : '—'],
            [t.gymHours, <>{fmtH(review.gymHours)}<small>{t.h} · {review.gymDays} {t.days}</small></>],
            [t.workHours, <>{fmtH(review.workHours)}<small>{t.h}</small></>],
            [t.studyHours, <>{fmtH(review.studyHours)}<small>{t.h}</small></>],
          ] as [string, React.ReactNode][]).map(([k, v]) => <div className="stat" key={k}><div className="k">{k}</div><div className="v">{v}</div></div>)}
        </div>
        {(review.bestDay || review.worstDay) && (
          <div className="stats" style={{ marginTop: 10, gridTemplateColumns: '1fr 1fr' }}>
            {review.bestDay && <button className="stat" style={{ border: 0, textAlign: 'left' }} onClick={() => openDay(review.bestDay!.key)}>
              <div className="k">{t.bestDay}</div><div className="v">{parseYmd(review.bestDay.key).getDate()}<small>· {review.bestDay.rating}/10</small></div></button>}
            {review.worstDay && <button className="stat" style={{ border: 0, textAlign: 'left' }} onClick={() => openDay(review.worstDay!.key)}>
              <div className="k">{t.worstDay}</div><div className="v">{parseYmd(review.worstDay.key).getDate()}<small>· {review.worstDay.rating}/10</small></div></button>}
          </div>
        )}
      </section>
    </div>
  );
}
