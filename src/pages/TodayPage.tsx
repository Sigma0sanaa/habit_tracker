import type { DayEntry } from '../types';
import { useApp, useDay } from '../store';
import { addDays, parseYmd, today } from '../lib/dates';
import { dayReview } from '../lib/review';
import { Icon, fmtH } from '../components/ui';
import { FoodSection, GymSection, HabitsSection, HealthSection, RatingBlock, StudySection, WorkSection } from '../components/sections';

export function TodayPage({ dayKey, setDayKey }: { dayKey: string; setDayKey: (k: string) => void }) {
  const { t } = useApp();
  const [day, save] = useDay(dayKey);
  const d = parseYmd(dayKey);
  const isToday = dayKey === today();
  const isFuture = dayKey > today();

  return (
    <div className="page">
      <header className="dayhead">
        <div className="when">
          <div className="wd">{t.weekdays[d.getDay()]} · {t.months[d.getMonth()]}{!isToday && <> · {d.getFullYear()}</>}</div>
          <div className="date">{d.getDate()}<small>{isToday ? t.today.toLowerCase() : ''}</small></div>
        </div>
        <div className="arrows">
          {!isToday && <button className="pill" onClick={() => setDayKey(today())}>{t.todayBtn}</button>}
          <button className="iconbtn" aria-label="prev" onClick={() => setDayKey(addDays(dayKey, -1))}>{Icon.left}</button>
          <button className="iconbtn" aria-label="next" disabled={isFuture} onClick={() => setDayKey(addDays(dayKey, 1))}>{Icon.right}</button>
        </div>
      </header>

      {/* key by day so pending text saves to its own day before switching */}
      <div key={dayKey}>
        <div className="book">
          <HabitsSection day={day} save={save} />
          <HealthSection day={day} save={save} />
          <GymSection day={day} save={save} />
          <FoodSection day={day} save={save} />
          <WorkSection day={day} save={save} />
          <StudySection day={day} save={save} />
        </div>
        <RatingBlock day={day} save={save} />
        <DayReviewView day={day} />
      </div>
    </div>
  );
}

function DayReviewView({ day }: { day: DayEntry }) {
  const { settings, t } = useApp();

  const r = dayReview(day, settings);
  const dash = '—';
  const stats: [string, React.ReactNode][] = [
    [t.habitsDone, r.habitsTotal ? <>{r.habitPct}<small>%</small></> : dash],
    [t.rating, r.rating !== null ? <>{r.rating}<small>/10</small></> : dash],
    [t.sleep, r.sleepHours !== null ? <>{fmtH(r.sleepHours)}<small>{t.h}</small></> : dash],
    [t.calories, r.kcal ? <>{r.kcal}<small>{t.kcal}</small></> : dash],
    [t.gym, r.gymMinutes ? <>{r.gymMinutes}<small>{t.min}</small></> : dash],
    [t.work, r.workHours ? <>{fmtH(r.workHours)}<small>{t.h}</small></> : dash],
    [t.study, r.studyHours ? <>{fmtH(r.studyHours)}<small>{t.h}</small></> : dash],
    [t.meds, r.medsTotal ? <>{r.medsTaken}<small>/{r.medsTotal}</small></> : dash],
  ];
  return (
    <section className="review">
      <h2>{t.dayReview}</h2>
      <div className="stats">
        {stats.map(([k, v]) => <div className="stat" key={k}><div className="k">{k}</div><div className="v">{v}</div></div>)}
      </div>
      {day.journal?.trim() && <p className="journal-quote">{day.journal}</p>}
    </section>
  );
}
