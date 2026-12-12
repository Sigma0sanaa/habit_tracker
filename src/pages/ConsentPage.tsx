import { useState } from 'react';
import type { Repo } from '../repo/types';
import type { Consent, Lang } from '../types';
import { DICTS } from '../i18n';
import { AccountData } from '../components/AccountData';
import { savedLang } from '../components/Problem';
import { POLICY_VERSION, PRIVACY_URL } from '../lib/consent';

/** Shown after signing in, before anything is recorded. Google sign-in creates accounts too, so a tick on the sign-up form would miss people. */
export function ConsentPage({ repo, uid, initialLang }: { repo: Repo; uid: string; initialLang?: Lang }) {
  const [lang, setLang] = useState<Lang>(initialLang ?? savedLang());
  const [age, setAge] = useState<Consent['age'] | null>(null);
  const [agreed, setAgreed] = useState(false);
  const t = DICTS[lang];
  const pick = (l: Lang) => { setLang(l); localStorage.setItem('ht:lang', l); };
  const accept = () => {
    if (age && agreed) repo.saveSettings(uid, { lang, consent: { version: POLICY_VERSION, at: Date.now(), age } });
  };
  return (
    <div className="login">
      <div className="card">
        <div className="seg" style={{ justifySelf: 'start', marginBottom: 12 }}>
          <button aria-pressed={lang === 'mn'} onClick={() => pick('mn')}>MN</button>
          <button aria-pressed={lang === 'en'} onClick={() => pick('en')}>EN</button>
        </div>
        <h1>{t.consentTitle}</h1>
        <p style={{ margin: 0 }}>{t.consentText}</p>
        <a href={`${PRIVACY_URL}#${lang}`} target="_blank" rel="noopener">{t.privacy}</a>
        <fieldset className="choices">
          <legend className="label">{t.ageTitle}</legend>
          <label><input type="radio" name="age" checked={age === '18+'} onChange={() => setAge('18+')} />{t.age18}</label>
          <label><input type="radio" name="age" checked={age === '16-17'} onChange={() => setAge('16-17')} />{t.age16}</label>
        </fieldset>
        <label className="choice"><input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />{t.consentAgree}</label>
        <button className="btn block" disabled={!age || !agreed} onClick={accept}>{t.consentAccept}</button>
        <button className="btn ghost block" onClick={() => repo.signOut()}>{t.consentDecline}</button>
        <details className="small"><summary className="muted">{t.dataTitle}</summary><AccountData repo={repo} uid={uid} t={t} lang={lang} /></details>
      </div>
    </div>
  );
}
