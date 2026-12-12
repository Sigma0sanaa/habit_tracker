import { Component, type ReactNode } from 'react';
import { DICTS } from '../i18n';
import type { Lang } from '../types';

/** Works before settings load, so the language comes from the last visit. */
export const savedLang = (): Lang => (localStorage.getItem('ht:lang') === 'en' ? 'en' : 'mn');

export function ProblemScreen({ onSignOut }: { onSignOut?: () => void }) {
  const t = DICTS[savedLang()];
  return (
    <div className="login">
      <div className="card" role="alert">
        <h1>{t.problemTitle}</h1>
        <p className="muted" style={{ margin: 0 }}>{t.problemText}</p>
        <button className="btn block" onClick={() => window.location.reload()}>{t.retry}</button>
        {onSignOut && <button className="btn ghost block" onClick={onSignOut}>{t.signOut}</button>}
      </div>
    </div>
  );
}

/** Anything that breaks while drawing ends up here instead of on a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <ProblemScreen /> : this.props.children; }
}
