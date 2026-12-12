import { useRef, useState } from 'react';
import { applyTheme, useApp } from '../store';
import { DEFAULT_GOALS, THEME_PRESETS, newId } from '../defaults';
import type { Goals } from '../types';
import { Icon, LazyInput } from '../components/ui';
import { PetPicker } from '../components/PetPicker';
import { AccountData } from '../components/AccountData';
import { PRIVACY_URL } from '../lib/consent';
import { InstallApp } from '../components/InstallApp';
import { ReminderSettings } from '../components/ReminderSettings';
import { num } from '../lib/calories';
import { customExercises } from '../data/exercises';
import type { Theme } from '../types';

function Adder({ placeholder, onAdd, extra }: { placeholder: string; onAdd: (name: string, extra: string) => void; extra?: string }) {
  const [v, setV] = useState('');
  const [x, setX] = useState('');
  const go = () => { if (v.trim()) { onAdd(v.trim(), x.trim()); setV(''); setX(''); } };
  const { t } = useApp();
  return (
    <div className="adder">
      <input className="field grow" value={v} placeholder={placeholder} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === 'Enter' && go()} />
      {extra !== undefined && <input className="field" style={{ width: 90 }} value={x} placeholder={extra} onChange={e => setX(e.target.value)} onKeyDown={e => e.key === 'Enter' && go()} />}
      <button className="btn" onClick={go} disabled={!v.trim()}>{t.add}</button>
    </div>
  );
}

export function SettingsPage() {
  const { settings, saveSettings, t, repo, user } = useApp();
  const habits = settings.habits.filter(h => !h.archived);
  const meds = settings.meds.filter(m => !m.archived);
  const [food, setFood] = useState({ name: '', kcal: '', protein: '', pcs: '' });

  // Color pickers fire continuously while dragging: preview live, save once it settles.
  const timer = useRef<number>();
  const draft = useRef<Theme>(settings.theme);
  const setTheme = (p: Partial<Theme>) => {
    draft.current = { ...settings.theme, ...p };
    applyTheme(draft.current);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { saveSettings({ theme: draft.current }); }, 400);
  };
  const activePreset = THEME_PRESETS.find(p => JSON.stringify(p.theme) === JSON.stringify(settings.theme))?.id;

  const addFood = () => {
    const kcal = num(food.kcal);
    if (!food.name.trim() || !kcal) return;
    saveSettings({ foods: [...settings.foods, { id: newId(), name: food.name.trim(), kcalPer100g: kcal, proteinPer100g: food.protein.trim() ? num(food.protein) : undefined, gramsPerPcs: num(food.pcs) || undefined, custom: true }] });
    setFood({ name: '', kcal: '', protein: '', pcs: '' });
  };

  return (
    <div className="page set">
      <header className="monthhead"><h1>{t.settings}</h1></header>

      <h2>{t.language}</h2>
      <div className="seg">
        <button aria-pressed={settings.lang === 'mn'} onClick={() => saveSettings({ lang: 'mn' })}>Монгол</button>
        <button aria-pressed={settings.lang === 'en'} onClick={() => saveSettings({ lang: 'en' })}>English</button>
      </div>

      <h2>{t.installApp}</h2>
      <InstallApp t={t} />

      <h2>{t.buddy}</h2>
      <PetPicker />
      <div className="row between">
        <span className="small muted">{t.buddyHint}</span>
        <div className="seg">
          <button aria-pressed={settings.buddy !== false} onClick={() => saveSettings({ buddy: true })}>On</button>
          <button aria-pressed={settings.buddy === false} onClick={() => saveSettings({ buddy: false })}>Off</button>
        </div>
      </div>

      <ReminderSettings />

      <h2>{t.goals}</h2>
      <div className="editlist">
        {([['waterMl', t.waterGoal], ['sleepH', t.sleepGoal], ['gymMin', t.gymGoal], ['workH', t.workGoal], ['studyH', t.studyGoal]] as [keyof Goals, string][]).map(([k, lbl]) => (
          <div className="row" key={k}>
            <span className="small muted grow">{lbl}</span>
            <LazyInput className="field num" style={{ width: 90 }} inputMode="decimal" value={settings.goals?.[k]}
              onCommit={v => saveSettings({ goals: { ...DEFAULT_GOALS, ...settings.goals, [k]: num(v) || DEFAULT_GOALS[k] } })} />
          </div>
        ))}
      </div>

      <h2>{t.manageHabits}</h2>
      <div className="editlist">
        {habits.map(h => (
          <div className="item" key={h.id}>
            <LazyInput className="nm-in grow" value={h.name} onCommit={v => v.trim() && saveSettings({ habits: settings.habits.map(x => x.id === h.id ? { ...x, name: v.trim() } : x) })} />
            <button className="x" aria-label={t.remove} onClick={() => saveSettings({ habits: settings.habits.map(x => x.id === h.id ? { ...x, archived: true } : x) })}>{Icon.x}</button>
          </div>
        ))}
      </div>
      <Adder placeholder={t.name} onAdd={name => saveSettings({ habits: [...settings.habits, { id: newId(), name }] })} />

      <h2>{t.manageMeds}</h2>
      <div className="editlist">
        {meds.map(m => (
          <div className="item" key={m.id}>
            <span className="nm">{m.name} {m.dose && <span className="muted small">{m.dose}</span>}</span>
            <button className="x" aria-label={t.remove} onClick={() => saveSettings({ meds: settings.meds.map(x => x.id === m.id ? { ...x, archived: true } : x) })}>{Icon.x}</button>
          </div>
        ))}
      </div>
      <Adder placeholder={t.name} extra={t.dose} onAdd={(name, dose) => saveSettings({ meds: [...settings.meds, { id: newId(), name, dose: dose || undefined }] })} />

      <h2>{t.manageFoods}</h2>
      <div className="editlist">
        {settings.foods.map(f => (
          <div className="item" key={f.id}>
            <span className="nm">{f.name} <span className="muted small">{f.kcalPer100g} {t.kcal}{f.proteinPer100g !== undefined && ` · ${t.protein.toLowerCase()} ${f.proteinPer100g}${t.g}`} / 100{t.g}{f.gramsPerPcs ? ` · 1 ${t.pcs} = ${f.gramsPerPcs}${t.g}` : ''}</span></span>
            <button className="x" aria-label={t.remove} onClick={() => saveSettings({ foods: settings.foods.filter(x => x.id !== f.id) })}>{Icon.x}</button>
          </div>
        ))}
      </div>
      <div className="adder" style={{ flexWrap: 'wrap' }}>
        <input className="field" style={{ flex: '1 1 100%' }} placeholder={t.name} value={food.name} onChange={e => setFood({ ...food, name: e.target.value })} />
        <input className="field" style={{ flex: '1 1 130px', width: 130 }} inputMode="decimal" placeholder={t.kcalPer100} value={food.kcal} onChange={e => setFood({ ...food, kcal: e.target.value })} />
        <input className="field" style={{ flex: '1 1 130px', width: 130 }} inputMode="decimal" placeholder={t.proteinPer100} value={food.protein} onChange={e => setFood({ ...food, protein: e.target.value })} />
        <input className="field" style={{ flex: '1 1 130px', width: 130 }} inputMode="decimal" placeholder={t.gramsPerPcs} value={food.pcs} onChange={e => setFood({ ...food, pcs: e.target.value })} />
        <button className="btn" onClick={addFood} disabled={!food.name.trim() || !num(food.kcal)}>{t.add}</button>
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <span className="small muted grow">{t.kcalGoal}</span>
        <LazyInput className="field num" style={{ width: 90 }} inputMode="numeric" value={settings.kcalGoal} onCommit={v => saveSettings({ kcalGoal: num(v) })} />
      </div>

      <h2>{t.manageExercises}</h2>
      <div className="chips">
        {customExercises(settings.exercises).map(e => (
          <span key={e} className="chip">{e}<button className="x" style={{ width: 22, height: 22, marginRight: -8 }} aria-label={t.remove}
            onClick={() => saveSettings({ exercises: settings.exercises.filter(x => x !== e) })}>{Icon.x}</button></span>
        ))}
      </div>
      <Adder placeholder={t.exName} onAdd={name => !settings.exercises.includes(name) && saveSettings({ exercises: [...settings.exercises, name] })} />

      <h2>{t.theme}</h2>
      <div className="swatches">
        {THEME_PRESETS.map(p => (
          <button key={p.id} className="swatch" aria-pressed={activePreset === p.id} onClick={() => { draft.current = p.theme; saveSettings({ theme: p.theme }); }}
            style={{ background: p.theme.surface, color: p.theme.text }}>
            <span className="small">{p.name}</span>
            <span className="dots">{[p.theme.bg, p.theme.text, p.theme.muted, p.theme.accent].map((c, i) => <i key={i} style={{ background: c }} />)}</span>
          </button>
        ))}
      </div>
      <div className="colors" style={{ marginTop: 10 }}>
        {(['bg', 'surface', 'text', 'muted', 'accent'] as const).map(k => (
          <label className="color" key={k}>
            <input type="color" key={settings.theme[k]} defaultValue={settings.theme[k]} onChange={e => setTheme({ [k]: e.target.value })} />
            {t[k]}
          </label>
        ))}
      </div>

      <h2>{t.account}</h2>
      {repo.mode === 'local' ? <p className="note">{t.localMode}</p> : (
        <div className="row between">
          <span className="small"><span className="muted">{t.syncOn}</span><br />{user.email ?? user.name}</span>
          <button className="btn ghost" onClick={() => repo.signOut()}>{t.signOut}</button>
        </div>
      )}

      <h2>{t.dataTitle}</h2>
      <AccountData repo={repo} uid={user.uid} t={t} lang={settings.lang} />
      <p className="small"><a href={`${PRIVACY_URL}#${settings.lang}`} target="_blank" rel="noopener">{t.privacy}</a></p>
    </div>
  );
}
