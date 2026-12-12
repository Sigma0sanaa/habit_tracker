import { cert, initializeApp } from 'firebase-admin/app';
import { FieldPath, FieldValue, getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import type { PushDoc } from '../src/lib/reminder.ts';
import { run, type Account } from './run.ts';

// Run by .github/workflows/reminders.yml every half hour.
const key = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!key) {
  console.log('FIREBASE_SERVICE_ACCOUNT is not set, so reminders are off. See README.');
  process.exit(0);
}
let account;
try { account = JSON.parse(key); } catch {
  // Never echo the value: the parser's own message would quote part of the key.
  console.error('FIREBASE_SERVICE_ACCOUNT is not valid JSON. Paste the whole key file.');
  process.exit(1);
}

const app = initializeApp({ credential: cert(account) });
const db = getFirestore(app);
const pushRef = (uid: string) => db.doc(`users/${uid}/meta/push`);

try {
  // users/{uid}/meta holds two docs: settings and push.
  const accounts = new Map<string, Account>();
  (await db.collectionGroup('meta').get()).forEach(d => {
    const uid = d.ref.parent.parent!.id;
    const a = accounts.get(uid) ?? { uid, push: {}, settings: {} };
    if (d.id === 'push') a.push = d.data() as PushDoc;
    if (d.id === 'settings') a.settings = d.data();
    accounts.set(uid, a);
  });

  const result = await run([...accounts.values()], Date.now(), {
    async send(token, data) {
      try {
        await getMessaging(app).send({ token, data, webpush: { headers: { Urgency: 'high', TTL: '7200' } } });
      } catch (e) { return (e as { code?: string }).code ?? 'unknown'; }
    },
    async dropToken(uid, device) { await pushRef(uid).update(new FieldPath('tokens', device), FieldValue.delete()); },
    async markSent(uid, sent) { await pushRef(uid).set({ sent }, { merge: true }); },
  });
  console.log(JSON.stringify(result));
  if (result.errors.length && !result.reminded) process.exitCode = 1;
} catch (e) {
  console.error('Reminder run failed:', (e as { code?: unknown }).code ?? (e as Error).name);
  process.exitCode = 1;
}
