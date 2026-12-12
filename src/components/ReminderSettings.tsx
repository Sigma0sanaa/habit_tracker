import { useState } from 'react';
import { useApp } from '../store';
import { pushStatus } from '../lib/push';
import { cachePetIcon } from '../lib/petIcon';
import { petOf } from '../lib/pets';
import { DEFAULT_REMINDER_HOURS, REMINDER_HOURS } from '../lib/reminder';

/** Phone reminders: on/off belongs to this device, the waiting time follows the account. */
export function ReminderSettings() {
  const { repo, user, settings, saveSettings, t } = useApp();
  const [status, setStatus] = useState(() => pushStatus(repo.mode));
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const turn = async (on: boolean) => {
    if (!repo.push || busy) return;
    setBusy(true); setFailed(false);
    try {
      await (on ? repo.push.enable(user.uid) : repo.push.disable(user.uid));
      if (on) cachePetIcon(petOf(settings)).catch(() => {});
    } catch { setFailed(true); }
    setStatus(pushStatus(repo.mode));
    setBusy(false);
  };

  const why = status === 'on' || status === 'off' ? null : t.pushWhy[status];
  return (
    <>
      <h2>{t.reminders}</h2>
      {why ? <p className="note">{why}</p> : (
        <>
          <div className="row between">
            <span className="small muted">{t.remindersHint}</span>
            <div className="seg">
              <button aria-pressed={status === 'on'} disabled={busy} onClick={() => turn(true)}>On</button>
              <button aria-pressed={status === 'off'} disabled={busy} onClick={() => turn(false)}>Off</button>
            </div>
          </div>
          {failed && <p className="note" role="alert">{t.pushFailed}</p>}
          {status === 'on' && (
            <div className="row between gap-top">
              <span className="small muted">{t.remindAfter}</span>
              <div className="seg">
                {REMINDER_HOURS.map(h => (
                  <button key={h} aria-pressed={(settings.reminderHours ?? DEFAULT_REMINDER_HOURS) === h} onClick={() => saveSettings({ reminderHours: h })}>{h} {t.h}</button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
