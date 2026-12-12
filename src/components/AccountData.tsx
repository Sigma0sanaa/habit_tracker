import { useState } from 'react';
import type { Repo } from '../repo/types';
import type { Dict } from '../i18n';
import type { Lang } from '../types';
import { authError } from '../lib/authErrors';
import { today } from '../lib/dates';

/** Download everything, or delete the account for good. */
export function AccountData({ repo, uid, t, lang }: { repo: Repo; uid: string; t: Dict; lang: Lang }) {
  const [asking, setAsking] = useState(false);
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const run = async (fn: () => Promise<void>) => {
    setErr(''); setBusy(true);
    try { await fn(); } catch (e) { setErr(authError(e, lang)); } finally { setBusy(false); }
  };
  const download = () => run(async () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(await repo.exportData(uid), null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = `habit-tracker-${today()}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  });
  const remove = () => run(async () => { await repo.deleteAccount(pass); window.location.reload(); });

  return (
    <div className="stack">
      <div className="row between">
        <span className="small muted">{t.exportHint}</span>
        <button className="btn ghost" disabled={busy} onClick={download}>{t.exportData}</button>
      </div>
      {repo.mode === 'firebase' && (asking ? (
        <form className="picked" onSubmit={e => { e.preventDefault(); remove(); }}>
          <b>{t.deleteAsk}</b>
          <span className="small muted">{repo.needsPassword() ? t.deleteWithPassword : t.deleteWithGoogle}</span>
          {repo.needsPassword() && (
            <input className="field" type="password" autoComplete="current-password" aria-label={t.password} placeholder={t.password}
              value={pass} onChange={e => setPass(e.target.value)} required />
          )}
          <div className="row">
            <button className="btn danger" type="submit" disabled={busy}>{busy ? t.deleting : t.deleteAccount}</button>
            <button className="btn ghost" type="button" disabled={busy} onClick={() => { setAsking(false); setPass(''); setErr(''); }}>{t.cancel}</button>
          </div>
        </form>
      ) : (
        <div className="row between">
          <span className="small muted">{t.deleteHint}</span>
          <button className="btn ghost" disabled={busy} onClick={() => setAsking(true)}>{t.deleteAccount}</button>
        </div>
      ))}
      {err && <p className="errtext" role="alert">{err}</p>}
    </div>
  );
}
