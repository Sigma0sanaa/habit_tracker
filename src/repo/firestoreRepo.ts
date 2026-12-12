import { initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut,
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, onSnapshot, collection, query, where, documentId,
} from 'firebase/firestore';
import type { DayEntry, Settings } from '../types';
import type { PushApi, Repo } from './types';
import { pushStatus } from '../lib/push';

/** Strip undefined values: Firestore rejects them. */
const clean = (v: unknown): any => JSON.parse(JSON.stringify(v));

export function createFirestoreRepo(config: FirebaseOptions): Repo {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  const dayRef = (uid: string, key: string) => doc(db, 'users', uid, 'days', key);
  const settingsRef = (uid: string) => doc(db, 'users', uid, 'meta', 'settings');

  // Messaging is loaded only when used; browsers without push never touch it.
  const push = () => import('./push').then(m => m.createPush(app, db));
  const pushApi: PushApi = {
    // Ask for permission before loading anything, while the tap still counts as a user gesture.
    async enable(uid) { if (await Notification.requestPermission() === 'granted') await (await push()).enable(uid); },
    async refresh(uid) { if (pushStatus('firebase') === 'on') await (await push()).refresh(uid); },
    async disable(uid) { if (pushStatus('firebase') === 'on') await (await push()).disable(uid); },
  };

  // Tells the reminder script when something was last logged; once a minute is plenty.
  let lastTouch = 0;
  const touch = (uid: string) => {
    if (Date.now() - lastTouch < 60_000) return;
    lastTouch = Date.now();
    setDoc(doc(db, 'users', uid, 'meta', 'push'), { lastActivity: lastTouch }, { merge: true }).catch(() => { lastTouch = 0; });
  };

  return {
    mode: 'firebase',
    push: pushApi,
    onUser(cb) {
      return onAuthStateChanged(auth, u =>
        cb(u ? { uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL } : null));
    },
    async signInGoogle() { await signInWithPopup(auth, new GoogleAuthProvider()); },
    async signInEmail(email, password, create) {
      if (create) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    },
    async resetPassword(email) {
      // Same answer whether or not the account exists, so strangers can't probe for emails.
      await sendPasswordResetEmail(auth, email).catch(e => { if (e?.code !== 'auth/user-not-found') throw e; });
    },
    async signOut() {
      // The next person on this device must not get this account's reminders.
      if (auth.currentUser) await pushApi.disable(auth.currentUser.uid).catch(() => {});
      lastTouch = 0;
      await signOut(auth);
    },
    watchSettings(uid, cb) {
      return onSnapshot(settingsRef(uid), s => cb(s.exists() ? (s.data() as Partial<Settings>) : null));
    },
    async saveSettings(uid, patch) { await setDoc(settingsRef(uid), clean(patch), { merge: true }); },
    watchDay(uid, key, cb) {
      return onSnapshot(dayRef(uid, key), s => cb((s.data() as DayEntry) ?? {}));
    },
    async saveDay(uid, key, patch) {
      touch(uid);
      // Firestore merge deep-merges maps and replaces arrays — same contract as localRepo.
      await setDoc(dayRef(uid, key), clean(patch), { merge: true });
    },
    watchRange(uid, from, to, cb) {
      const q = query(collection(db, 'users', uid, 'days'),
        where(documentId(), '>=', from), where(documentId(), '<=', to));
      return onSnapshot(q, snap => {
        const out: Record<string, DayEntry> = {};
        snap.forEach(d => { out[d.id] = d.data() as DayEntry; });
        cb(out);
      });
    },
  };
}
