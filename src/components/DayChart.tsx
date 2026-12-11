import type { CatId, DayEntry, Settings } from '../types';
import type { Dict } from '../i18n';
import { CAT_COLOR, minutesOf, overall, progress } from '../lib/categories';
import { fmtH } from './ui';
import { CatIcon, catLabel } from './cats';

export function valueText(cat: CatId, d: DayEntry | undefined, s: Settings, t: Dict): string {
  const p = progress(cat, d, s);
  switch (cat) {
    case 'sleep': case 'work': case 'study': return `${fmtH(p.value)}/${fmtH(p.goal)}${t.h}`;
    case 'water': return p.goal >= 1000 ? `${fmtH(Math.round(p.value / 100) / 10)}/${fmtH(p.goal / 1000)}${t.l}` : `${p.value}/${p.goal}${t.ml_}`;
    case 'gym': return `${p.value}/${p.goal}${t.min}`;
    case 'food': return p.goal ? `${p.value}/${p.goal}` : `${p.value} ${t.kcal}`;
    case 'mood': return p.value ? `${p.value}/10` : '—';
    default: return p.goal ? `${p.value}/${p.goal}` : '—';
  }
}

/** Concentric progress rings, one per tracked category (outermost = first chip). */
export function Rings({ cats, day, settings, t, onPick, label }: {
  cats: CatId[]; day: DayEntry; settings: Settings; t: Dict; onPick: (c: CatId) => void; label: string;
}) {
  const S = 320, R = 152, inner = 64, gap = 4;
  const n = Math.max(cats.length, 1);
  const w = Math.min(20, (R - inner) / n - gap);
  const total = overall(cats, day, settings);
  return (
    <div className="rings">
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`${label}: ${total ?? 0}%`}>
        {cats.map((c, i) => {
          const r = R - w / 2 - i * (w + gap);
          const C = 2 * Math.PI * r;
          const pct = progress(c, day, settings).pct ?? 0;
          return (
            <g key={c} className="ring" onClick={() => onPick(c)}>
              <title>{catLabel(c, t)}: {valueText(c, day, settings, t)}</title>
              <circle cx={S / 2} cy={S / 2} r={r} fill="none" stroke={CAT_COLOR[c]} strokeOpacity={0.16} strokeWidth={w} />
              {pct > 0 && (
                <circle cx={S / 2} cy={S / 2} r={r} fill="none" stroke={CAT_COLOR[c]} strokeWidth={w} strokeLinecap="round"
                  strokeDasharray={`${pct * C} ${C}`} transform={`rotate(-90 ${S / 2} ${S / 2})`} className="arc" />
              )}
            </g>
          );
        })}
      </svg>
      <div className="rings-center">
        <b>{total ?? '—'}<small>{total !== null && '%'}</small></b>
        <span>{label}</span>
      </div>
    </div>
  );
}

export function Legend({ cats, day, settings, t, onPick, active }: {
  cats: CatId[]; day: DayEntry; settings: Settings; t: Dict; onPick: (c: CatId) => void; active: CatId | null;
}) {
  return (
    <div className="legend">
      {cats.map(c => {
        const p = progress(c, day, settings);
        return (
          <button key={c} className="lg" aria-pressed={active === c} onClick={() => onPick(c)} style={{ ['--c' as string]: CAT_COLOR[c] }}>
            <span className="lg-ico"><CatIcon cat={c} /></span>
            <span className="lg-name">{catLabel(c, t)}</span>
            <span className="lg-val">{valueText(c, day, settings, t)}</span>
            <span className="lg-bar"><i style={{ width: `${Math.round((p.pct ?? 0) * 100)}%` }} /></span>
          </button>
        );
      })}
    </div>
  );
}

/** 24-hour strip with what was logged and when (water, meals) and a "now" marker. */
export function Timeline({ day, cats, t, isToday }: { day: DayEntry; cats: CatId[]; t: Dict; isToday: boolean }) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const pos = (m: number) => `${(m / 1440) * 100}%`;
  const lanes: { cat: CatId; items: { at: string; label: string; size: number }[] }[] = [];
  if (cats.includes('water')) lanes.push({ cat: 'water', items: (day.water?.log ?? []).map(w => ({ at: w.at, label: `${w.ml} ${t.ml_}`, size: Math.min(18, 8 + w.ml / 50) })) });
  if (cats.includes('food')) lanes.push({ cat: 'food', items: (day.food ?? []).filter(f => f.at).map(f => ({ at: f.at!, label: `${f.name} · ${f.kcal} ${t.kcal}`, size: Math.min(18, 8 + f.kcal / 60) })) });
  if (!lanes.length) return null;
  return (
    <div className="timeline">
      <div className="tl-head">{t.timeline}</div>
      <div className="tl-body">
        <div className="tl-ticks">
          {[0, 3, 6, 9, 12, 15, 18, 21, 24].map(h => <span key={h} style={{ left: pos(h * 60) }}>{String(h).padStart(2, '0')}</span>)}
        </div>
        {lanes.map(l => (
          <div className="tl-lane" key={l.cat} style={{ ['--c' as string]: CAT_COLOR[l.cat] }}>
            <span className="tl-ico" title={catLabel(l.cat, t)}><CatIcon cat={l.cat} /></span>
            <div className="tl-track">
              {l.items.map((it, i) => (
                <i key={i} title={`${it.at} · ${it.label}`} style={{ left: pos(minutesOf(it.at)), width: it.size, height: it.size }} />
              ))}
            </div>
          </div>
        ))}
        {isToday && <div className="tl-now" style={{ left: `calc(28px + (100% - 28px) * ${nowMin / 1440})` }}><span>{t.now}</span></div>}
      </div>
    </div>
  );
}
