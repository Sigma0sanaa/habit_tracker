import { useState } from 'react';
import type { Repo } from '../repo/types';
import { InstallOffer } from '../components/InstallApp';
import { DICTS } from '../i18n';
import type { Lang } from '../types';

const errText = (code: string, lang: Lang) => {
  const mn: Record<string, string> = {
    'auth/invalid-credential': 'И-мэйл эсвэл нууц үг буруу байна.',
    'auth/email-already-in-use': 'Энэ и-мэйлээр бүртгэл үүссэн байна. Нэвтэрнэ үү.',
    'auth/weak-password': 'Нууц үг дор хаяж 6 тэмдэгттэй байх ёстой.',
    'auth/invalid-email': 'И-мэйл хаяг буруу байна.',
    'auth/popup-closed-by-user': 'Google цонх хаагдсан. Дахин оролдоно уу.',
    'auth/network-request-failed': 'Интернэт холболтоо шалгана уу.',
    'auth/too-many-requests': 'Хэт олон удаа оролдлоо. Түр хүлээгээд дахин оролдоно уу.',
  };
  const en: Record<string, string> = {
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/email-already-in-use': 'An account with this email exists. Log in instead.',
    'auth/weak-password': 'Password needs at least 6 characters.',
    'auth/invalid-email': 'That email address is not valid.',
    'auth/popup-closed-by-user': 'The Google window was closed. Try again.',
    'auth/network-request-failed': 'Check your internet connection.',
    'auth/too-many-requests': 'Too many attempts. Wait a little and try again.',
  };
  return (lang === 'mn' ? mn : en)[code] ?? code;
};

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
    try { await fn(); } catch (e: any) { setErr(errText(e?.code ?? String(e), lang)); } finally { setBusy(false); }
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
        <button className="btn block" disabled={busy} onClick={() => run(() => repo.signInGoogle())}>{t.withGoogle}</button>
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
        <InstallOffer t={t} />
      </div>
    </div>
  );
}
