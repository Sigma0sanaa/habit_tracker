import type { FirebaseApp } from 'firebase/app';
import { deleteToken, getMessaging, getToken } from 'firebase/messaging';
import { deleteField, doc, setDoc, type Firestore } from 'firebase/firestore';
import { VAPID_KEY, deviceId, setPushFlag } from '../lib/push';
import type { PushApi } from './types';

const within = <T>(p: Promise<T>, ms: number): Promise<T> =>
  Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

/** Reminder registration: one FCM token per device in users/{uid}/meta/push, read by reminder/send.ts.
 *  firestoreRepo checks permission and status before calling in here. */
export function createPush(app: FirebaseApp, db: Firestore): PushApi {
  const ref = (uid: string) => doc(db, 'users', uid, 'meta', 'push');

  const register = async (uid: string, extra: object) => {
    const serviceWorkerRegistration = await within(navigator.serviceWorker.ready, 10_000);
    const token = await getToken(getMessaging(app), { vapidKey: VAPID_KEY, serviceWorkerRegistration });
    await within(setDoc(ref(uid), {
      tokens: { [deviceId()]: { token, at: Date.now() } },
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...extra,
    }, { merge: true }), 10_000);
  };

  return {
    async enable(uid) {
      await register(uid, { lastActivity: Date.now() });
      setPushFlag(true);
    },
    async refresh(uid) {
      // Tokens rotate and people travel, so re-register on every start.
      await register(uid, {});
    },
    async disable(uid) {
      setPushFlag(false);
      // Either half alone stops the reminders, so one failing (offline) must not block the other.
      await Promise.allSettled([
        within(setDoc(ref(uid), { tokens: { [deviceId()]: deleteField() } }, { merge: true }), 4000),
        within(deleteToken(getMessaging(app)), 4000),
      ]);
      const reg = await navigator.serviceWorker.getRegistration();
      await (await reg?.pushManager.getSubscription())?.unsubscribe();
    },
  };
}
