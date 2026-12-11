import { useState } from 'react';
import { AppProvider, useApp } from './store';
import { TodayPage } from './pages/TodayPage';
import { MonthPage } from './pages/MonthPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { Icon } from './components/ui';
import { today } from './lib/dates';

type Tab = 'today' | 'month' | 'settings';

function Shell() {
  const { t } = useApp();
  const [tab, setTab] = useState<Tab>('today');
  const [dayKey, setDayKey] = useState(today());
  const go = (k: Tab) => { setTab(k); window.scrollTo({ top: 0 }); };

  return (
    <div className="app">
      {tab === 'today' && <TodayPage dayKey={dayKey} setDayKey={setDayKey} />}
      {tab === 'month' && <MonthPage openDay={k => { setDayKey(k); go('today'); }} />}
      {tab === 'settings' && <SettingsPage />}
      <nav className="nav">
        {(['today', 'month', 'settings'] as Tab[]).map(k => (
          <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>
            {Icon[k]}<span>{t[k]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider login={repo => <LoginPage repo={repo} />} loading={<div className="loading">…</div>}>
      <Shell />
    </AppProvider>
  );
}
