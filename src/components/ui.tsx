import { createContext, useContext, useState, type ReactNode } from 'react';

/** Inside a dashboard panel a section shows only its body (the panel has its own header). */
export const BareSections = createContext(false);

const P = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
);

export const Icon = {
  today: P(<><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /><circle cx="12" cy="15" r="1.6" fill="currentColor" stroke="none" /></>),
  month: P(<><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" /></>),
  settings: P(<><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>),
  habits: P(<><rect x="4" y="4" width="16" height="16" rx="4" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>),
  health: P(<><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></>),
  gym: P(<><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11" /></>),
  food: P(<><path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M17 21V3c-2 1-3 3.5-3 7s1 4 3 4" /></>),
  work: P(<><rect x="3.5" y="7" width="17" height="12.5" rx="2.5" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12.5h17" /></>),
  study: P(<><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5ZM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5Z" /></>),
  left: P(<path d="m14.5 6-6 6 6 6" />),
  right: P(<path d="m9.5 6 6 6-6 6" />),
  check: P(<path d="m5 12.5 4.5 4.5L19 7.5" />),
  x: P(<path d="M7 7l10 10M17 7 7 17" />),
  plus: P(<path d="M12 5v14M5 12h14" />),
  moon: P(<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />),
  sleep: P(<><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" /><path d="M15 4h3l-3 3.5h3" /></>),
  water: P(<path d="M12 3.5s6 6.4 6 10.6a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5Z" />),
  mood: P(<><circle cx="12" cy="12" r="8.5" /><path d="M8.5 14a4.2 4.2 0 0 0 7 0M9 9.8h.01M15 9.8h.01" /></>),
  menu: P(<path d="M4.5 7h15M4.5 12h15M4.5 17h15" />),
  layers: P(<><path d="m12 4 8.5 4.5L12 13 3.5 8.5Z" /><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16 12 20.5 20.5 16" /></>),
  target: P(<><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.2" /><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5" /></>),
  palette: P(<><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.5 0 2-1 1.6-2.2-.5-1.6.4-2.8 2-2.800h2c1.7 0 2.9-1.3 2.9-3.2 0-4.9-3.8-8.8-8.5-8.800Z" /><path d="M7.5 12h.01M9.5 8h.01M14.5 8h.01" /></>),
  up: P(<path d="m7 14.5 5-5 5 5" />),
  down: P(<path d="m7 9.5 5 5 5-5" />),
  toEnd: P(<><path d="m6 6.5 7 5.5-7 5.5Z" fill="currentColor" /><path d="M17 6v12" /></>),
  prev: P(<path d="m15 6.5-7 5.5 7 5.5Z" fill="currentColor" />),
  paw: P(<><circle cx="7" cy="10" r="1.8" /><circle cx="10.5" cy="6.5" r="1.8" /><circle cx="14.5" cy="6.5" r="1.8" /><circle cx="18" cy="10" r="1.8" /><path d="M8 16.5c0-2.5 2-4.5 4-4.5s4 2 4 4.5c0 1.6-1.5 2.5-4 2.5s-4-.9-4-2.5Z" /></>),
};

export function Section({ id, icon, title, summary, children, defaultOpen = false }: {
  id: string; icon: ReactNode; title: string; summary?: ReactNode; children: ReactNode; defaultOpen?: boolean;
}) {
  const storeKey = `ht:open:${id}`;
  const [open, setOpen] = useState(() => { const v = localStorage.getItem(storeKey); return v === null ? defaultOpen : v === '1'; });
  const toggle = () => { setOpen(o => { localStorage.setItem(storeKey, o ? '0' : '1'); return !o; }); };
  if (useContext(BareSections)) return <div className="sec-body bare">{children}</div>;
  return (
    <section className="sec" data-open={open}>
      <button className="sec-head" onClick={toggle} aria-expanded={open}>
        <span className="ico">{icon}</span>
        <span className="title">{title}</span>
        <span className="sum">{summary}</span>
        <span className="chev">{Icon.right}</span>
      </button>
      {open && <div className="sec-body">{children}</div>}
    </section>
  );
}

export function Stepper({ value, onChange, step = 1, min = 0, max = 999, unit, format }: {
  value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; unit?: string; format?: (v: number) => string;
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v * 100) / 100)));
  return (
    <div className="stepper">
      <button type="button" onClick={() => set(value - step)} aria-label="−">−</button>
      <span className="v">{format ? format(value) : value}{unit && <small>{unit}</small>}</span>
      <button type="button" onClick={() => set(value + step)} aria-label="+">+</button>
    </div>
  );
}

/** Input that edits locally and commits on blur / Enter. Re-syncs when the stored value changes. */
export function LazyInput({ value, onCommit, className = 'field', ...rest }: {
  value: string | number | undefined; onCommit: (v: string) => void; className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onBlur'>) {
  const v = value === undefined || value === 0 ? '' : String(value);
  return (
    <input
      key={v}
      defaultValue={v}
      className={className}
      onBlur={e => { if (e.currentTarget.value !== v) onCommit(e.currentTarget.value); }}
      onKeyDown={e => { if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur(); }}
      {...rest}
    />
  );
}

export function Check({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="check" aria-pressed={on} onClick={onClick}>
      <span className="box">{Icon.check}</span>
      <span className="name">{children}</span>
    </button>
  );
}

export const fmtH = (h: number) => (Number.isInteger(h) ? String(h) : h.toFixed(1));
