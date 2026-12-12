import { useEffect, useRef, useState } from 'react';
import { AppProvider, useApp } from './store';
import { Dashboard } from './pages/Dashboard';
import { MonthPage } from './pages/MonthPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { Icon } from './components/ui';
import { rollDay, today } from './lib/dates';
import { pushStatus } from './lib/push';
import { cachePetIcon } from './lib/petIcon';
import { petOf } from './lib/pets';

type View = 'home' | 'month' | 'settings';

function Shell() {
  const { t, repo, user, settings } = useApp();
  const pet = petOf(settings);
  useEffect(() => { repo.push?.refresh(user.uid).catch(() => {}); }, [repo, user.uid]);
  // Notifications wear the current pet.
  useEffect(() => { if (pushStatus(repo.mode) === 'on') cachePetIcon(pet).catch(() => {}); }, [repo, pet.animal, pet.color]);
  const [view, setView] = useState<View>('home');
  const [dayKey, setDayKey] = useState(today());
  // An installed app stays open for days: follow the date past midnight and on every return to it.
  const [, setTodayKey] = useState(dayKey);
  const lastToday = useRef(dayKey);
  useEffect(() => {
    const check = () => {
      const now = today();
      const prev = lastToday.current;
      if (now === prev) return;
      lastToday.current = now;
      setTodayKey(now); // re-renders the pages, which compare against today()
      setDayKey(k => rollDay(k, prev, now));
    };
    const id = window.setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', check); window.removeEventListener('focus', check); };
  }, []);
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
