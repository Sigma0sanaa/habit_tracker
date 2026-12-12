import { useSyncExternalStore } from 'react';
import type { Dict } from '../i18n';
import { installStatus, promptInstall, subscribeInstall } from '../lib/install';

/** One tap where the browser allows it, otherwise the steps for this device. */
export function InstallApp({ t }: { t: Dict }) {
  const status = useSyncExternalStore(subscribeInstall, installStatus);
  if (status !== 'prompt') return <p className="note">{t.installHow[status]}</p>;
  return (
    <div className="row between">
      <span className="small muted">{t.installHint}</span>
      <button className="btn" onClick={() => promptInstall()}>{t.install}</button>
    </div>
  );
}

/** For the login page: nothing to say once the app is installed. */
export function InstallOffer({ t }: { t: Dict }) {
  const status = useSyncExternalStore(subscribeInstall, installStatus);
  if (status === 'installed') return null;
  if (status === 'prompt') return <button className="btn ghost block" onClick={() => promptInstall()}>{t.installApp}</button>;
  if (status === 'accepted') return <p className="small muted">{t.installHow.accepted}</p>;
  return <details className="small muted"><summary>{t.installApp}</summary><p>{t.installHow[status]}</p></details>;
}
