import { useEffect, useState } from 'react';
import type { CatId } from '../types';
import { useApp } from '../store';
import { ALL_CATS, CAT_COLOR } from '../lib/categories';
import { Icon } from './ui';
import { CatIcon, catLabel } from './cats';

/** Modal where the user ticks which categories appear on the home screen. */
export function CategoryPicker({ onClose }: { onClose: () => void }) {
  const { settings, saveSettings, t } = useApp();
  const [sel, setSel] = useState<CatId[]>(settings.dashboard ?? []);
  const toggle = (c: CatId) => setSel(s => (s.includes(c) ? s.filter(x => x !== c) : [...s, c]));
  const done = () => {
    // keep the order the categories have in ALL_CATS so the rings stay stable
    saveSettings({ dashboard: ALL_CATS.filter(c => sel.includes(c)) });
    onClose();
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pick-title" onClick={e => e.stopPropagation()}>
        <div className="row between">
          <h2 id="pick-title">{t.pickTitle}</h2>
          <button className="x" aria-label={t.cancel} onClick={onClose}>{Icon.x}</button>
        </div>
        <p className="muted small" style={{ margin: '0 0 14px' }}>{t.pickHint}</p>
        <div className="pick-grid">
          {ALL_CATS.map(c => {
            const on = sel.includes(c);
            return (
              <button key={c} className="pick" aria-pressed={on} onClick={() => toggle(c)} style={{ ['--c' as string]: CAT_COLOR[c] }}>
                <span className="pick-ico"><CatIcon cat={c} /></span>
                <span className="pick-txt"><b>{catLabel(c, t)}</b><span>{t.catDesc[c]}</span></span>
                <span className="pick-box">{Icon.check}</span>
              </button>
            );
          })}
        </div>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
          <button className="btn ghost" onClick={onClose}>{t.cancel}</button>
          <button className="btn" onClick={done}>{t.done}</button>
        </div>
      </div>
    </div>
  );
}
