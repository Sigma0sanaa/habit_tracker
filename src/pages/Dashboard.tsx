import { useEffect, useState } from 'react';
import type { CatId } from '../types';
import { useApp, useDay } from '../store';
import { addDays, parseYmd, today, ymd } from '../lib/dates';
import { CAT_COLOR, hhmm } from '../lib/categories';
import type { Nudge } from '../lib/buddy';
import { BareSections, Icon } from '../components/ui';
import { CatIcon, CatPanel, catLabel } from '../components/cats';
import { Legend, Rings, Timeline, valueText } from '../components/DayChart';
import { CategoryPicker } from '../components/CategoryPicker';
import { Buddy } from '../components/Buddy';

export function Dashboard({ dayKey, setDayKey, openMonth, openSettings }: {
  dayKey: string; setDayKey: (k: string) => void; openMonth: () => void; openSettings: () => void;
}) {
  const { settings, saveSettings, t } = useApp();
  const [day, save] = useDay(dayKey);
  const [active, setActive] = useState<CatId | null>(null);
  const [picker, setPicker] = useState(false);
  const cats = settings.dashboard ?? [];
  const d = parseYmd(dayKey);
  const isToday = dayKey === today();

  useEffect(() => { if (active && !cats.includes(active)) setActive(null); }, [cats, active]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !picker) setActive(null); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [picker]);

  const pick = (c: CatId) => setActive(a => (a === c ? null : c));
  const onNudge = (n: Nudge) => {
    if (n.action.kind === 'water') {
      const ml = day.water?.ml ?? 0;
      save({ water: { ml: ml + n.action.ml, log: [...(day.water?.log ?? []), { at: hhmm(), ml: n.action.ml }] } });
    } else setActive(n.action.cat);
  };

  return (
    <div className="dash">
      <header className="topbar">
        <span className="tb-title">{t.dashTitle}</span>
        <div className="tb-chips">
          {cats.map(c => (
            <button key={c} className="tb-chip" aria-pressed={active === c} aria-label={catLabel(c, t)} title={catLabel(c, t)} onClick={() => pick(c)} style={{ ['--c' as string]: CAT_COLOR[c] }}>
              <CatIcon cat={c} />
              <span>{catLabel(c, t)}</span>
            </button>
          ))}
        </div>
        <button className="tb-chip add" onClick={() => setPicker(true)}>{Icon.plus}<span>{t.addCats}</span></button>
      </header>

      <aside className="fabs">
        <button className="fab" aria-label={t.settings} title={t.settings} onClick={openSettings}>{Icon.menu}</button>
        <button className="fab" aria-label={t.pickTitle} title={t.pickTitle} onClick={() => setPicker(true)}>{Icon.layers}</button>
        <button className="fab" aria-label={t.month} title={t.month} onClick={openMonth}>{Icon.month}</button>
        <button className="fab" aria-label={t.goToday} title={t.goToday} onClick={() => setDayKey(today())} disabled={isToday}>{Icon.target}</button>
        <button className="fab lang" aria-label={t.language} title={t.language}
          onClick={() => saveSettings({ lang: settings.lang === 'mn' ? 'en' : 'mn' })}>{settings.lang === 'mn' ? 'EN' : 'MN'}</button>
      </aside>

      <main className="dash-main" data-panel={!!active}>
        <div className="dash-when">
          <span>{t.weekdays[d.getDay()]} · {d.getDate()} {t.months[d.getMonth()]}</span>
          {isToday && <b>{t.today}</b>}
        </div>
        {cats.length === 0 ? (
          <button className="empty" onClick={() => setPicker(true)}>{Icon.layers}<span>{t.noCats}</span></button>
        ) : (
          <>
            <div className="chart">
              <Rings cats={cats} day={day} settings={settings} t={t} onPick={pick} label={t.dayProgress} />
              <Legend cats={cats} day={day} settings={settings} t={t} onPick={pick} active={active} />
            </div>
            <Timeline day={day} cats={cats} t={t} isToday={isToday} />
          </>
        )}
      </main>

      {active && (
        <section className="sheet" aria-label={catLabel(active, t)} style={{ ['--c' as string]: CAT_COLOR[active] }}>
          <div className="sheet-head">
            <span className="sheet-ico"><CatIcon cat={active} /></span>
            <h2>{catLabel(active, t)}</h2>
            <span className="sheet-val">{valueText(active, day, settings, t)}</span>
            <button className="x" aria-label={t.back} onClick={() => setActive(null)}>{Icon.x}</button>
          </div>
          {/* key by day so pending text saves to its own day before switching */}
          <div className="sheet-body" key={`${dayKey}:${active}`}>
            <BareSections.Provider value={true}>
              <CatPanel cat={active} day={day} save={save} />
            </BareSections.Provider>
          </div>
        </section>
      )}

      <DateBar dayKey={dayKey} setDayKey={setDayKey} />
      {settings.buddy !== false && <Buddy day={day} settings={settings} t={t} isToday={isToday} onAction={onNudge} onCustomize={openSettings} />}
      {picker && <CategoryPicker onClose={() => setPicker(false)} />}
    </div>
  );
}

/** Bottom date control: step day / month / year, jump back to today. Never goes into the future. */
function DateBar({ dayKey, setDayKey }: { dayKey: string; setDayKey: (k: string) => void }) {
  const { t } = useApp();
  const [hidden, setHidden] = useState(false);
  const d = parseYmd(dayKey);
  const todayKey = today();
  const clamp = (k: string) => (k > todayKey ? todayKey : k);
  const shiftMonths = (n: number) => {
    const y = d.getFullYear(), m = d.getMonth() + n;
    const last = new Date(y, m + 1, 0).getDate();
    return ymd(new Date(y, m, Math.min(d.getDate(), last)));
  };
  const go = (k: string) => setDayKey(clamp(k));
  const parts: { key: string; label: string; up: string; down: string }[] = [
    { key: 'd', label: String(d.getDate()), up: addDays(dayKey, 1), down: addDays(dayKey, -1) },
    { key: 'm', label: t.months[d.getMonth()], up: shiftMonths(1), down: shiftMonths(-1) },
    { key: 'y', label: String(d.getFullYear()), up: shiftMonths(12), down: shiftMonths(-12) },
  ];
  return (
    <div className="datebar" data-hidden={hidden}>
      <button className="db-toggle" aria-label={hidden ? t.showBar : t.hideBar} onClick={() => setHidden(h => !h)}>{hidden ? Icon.up : Icon.down}</button>
      {!hidden && (
        <div className="db">
          <button className="db-btn" aria-label={t.prevDay} onClick={() => go(addDays(dayKey, -1))}>{Icon.prev}</button>
          {parts.map(p => (
            <div className="db-part" key={p.key}>
              <button aria-label="+" disabled={p.up > todayKey && dayKey === todayKey} onClick={() => go(p.up)}>{Icon.up}</button>
              <span>{p.label}</span>
              <button aria-label="−" onClick={() => go(p.down)}>{Icon.down}</button>
            </div>
          ))}
          <button className="db-btn" aria-label={t.goToday} disabled={dayKey === todayKey} onClick={() => setDayKey(todayKey)}>{Icon.toEnd}</button>
        </div>
      )}
    </div>
  );
}
