import { useState } from 'react';
import { AppProvider, useApp } from './store';
import { Dashboard } from './pages/Dashboard';
import { MonthPage } from './pages/MonthPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { Icon } from './components/ui';
import { today } from './lib/dates';

type View = 'home' | 'month' | 'settings';

function Shell() {
  const { t } = useApp();
  const [view, setView] = useState<View>('home');
  const [dayKey, setDayKey] = useState(today());
  const go = (v: View) => { setView(v); window.scrollTo({ top: 0 }); };

  if (view === 'home') {
    return <Dashboard dayKey={dayKey} setDayKey={setDayKey} openMonth={() => go('month')} openSettings={() => go('settings')} />;
  }
  return (
    <div className="app">
      <button className="backbtn" onClick={() => go('home')}>{Icon.left}<span>{t.home}</span></button>
      {view === 'month' && <MonthPage openDay={k => { setDayKey(k); go('home'); }} />}
      {view === 'settings' && <SettingsPage />}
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
