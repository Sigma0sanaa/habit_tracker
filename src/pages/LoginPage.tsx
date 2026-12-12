import { useState } from 'react';
import type { Repo } from '../repo/types';
import { InstallOffer } from '../components/InstallApp';
import { DICTS } from '../i18n';
import type { Lang } from '../types';
import { authError } from '../lib/authErrors';
import { PRIVACY_URL } from '../lib/consent';
import { isInApp } from '../lib/install';


export function LoginPage({ repo }: { repo: Repo }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('ht:lang') as Lang) || 'mn');
  const t = DICTS[lang];
  const [create, setCreate] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setErr(''); setInfo(''); setBusy(true);
    try { await fn(); } catch (e) { setErr(authError(e, lang)); } finally { setBusy(false); }
  };
  const reset = () => {
    if (!email.trim()) { setInfo(''); setErr(t.resetNeedEmail); return; }
    run(async () => { await repo.resetPassword(email.trim()); setInfo(t.resetSent); });
  };
  const switchLang = (l: Lang) => { setLang(l); localStorage.setItem('ht:lang', l); };

  return (
    <div className="login">
      <div className="card">
        <div className="seg" style={{ justifySelf: 'start', marginBottom: 20 }}>
          <button aria-pressed={lang === 'mn'} onClick={() => switchLang('mn')}>MN</button>
          <button aria-pressed={lang === 'en'} onClick={() => switchLang('en')}>EN</button>
        </div>
        <h1>Habit<br />Tracker</h1>
        <p className="muted" style={{ margin: '0 0 12px' }}>{t.tagline}</p>
        {isInApp() && <p className="note" style={{ margin: 0 }}>{t.inAppLogin}</p>}
        <button className="btn block" disabled={busy || isInApp()} onClick={() => run(() => repo.signInGoogle())}>{t.withGoogle}</button>
        <div className="or">{t.or}</div>
        <form style={{ display: 'grid', gap: 10 }} onSubmit={e => { e.preventDefault(); run(() => repo.signInEmail(email, pass, create)); }}>
          <input className="field" type="email" autoComplete="email" placeholder={t.email} value={email} onChange={e => setEmail(e.target.value)} required />
          <input className="field" type="password" autoComplete={create ? 'new-password' : 'current-password'} placeholder={t.password} value={pass} onChange={e => setPass(e.target.value)} required minLength={6} />
          <button className="btn ghost block" disabled={busy} type="submit">{create ? t.signup : t.login}</button>
        </form>
        {err && <p className="err" role="alert">{err}</p>}
        {info && <p className="small" role="status" style={{ margin: 0 }}>{info}</p>}
        {!create && <button className="linkbtn small" style={{ justifySelf: 'start' }} disabled={busy} onClick={reset}>{t.forgot}</button>}
        <p className="small muted" style={{ margin: 0 }}>
          {create ? t.haveAccount : t.noAccount}{' '}
          <button className="linkbtn" onClick={() => { setCreate(c => !c); setErr(''); setInfo(''); }}>{create ? t.login : t.signup}</button>
        </p>
        <a className="small muted" href={`${PRIVACY_URL}#${lang}`} target="_blank" rel="noopener">{t.privacy}</a>
        <InstallOffer t={t} />
      </div>
    </div>
  );
}
