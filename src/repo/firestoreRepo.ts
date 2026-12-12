import { initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  getAuth, connectAuthEmulator, onAuthStateChanged, GoogleAuthProvider, signInWithPopup,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut,
  EmailAuthProvider, reauthenticateWithCredential, reauthenticateWithPopup, deleteUser,
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, onSnapshot, collection, query, where, documentId,
  connectFirestoreEmulator, getDocFromServer, getDocsFromServer, writeBatch, terminate, clearIndexedDbPersistence,
} from 'firebase/firestore';
import type { DayEntry, Settings } from '../types';
import type { Problem, PushApi, Repo } from './types';
import { pushStatus } from '../lib/push';

/** Strip undefined values: Firestore rejects them. */
const clean = (v: unknown): any => JSON.parse(JSON.stringify(v));

export function createFirestoreRepo(config: FirebaseOptions): Repo {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  // Local testing only (see README); production builds drop this.
  if (import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATOR) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  const dayRef = (uid: string, key: string) => doc(db, 'users', uid, 'days', key);
  const settingsRef = (uid: string) => doc(db, 'users', uid, 'meta', 'settings');

  // Signing out and deleting cut off the open listeners; that is expected, not a problem to report.
  let closing = false;
  const problemListeners = new Set<(p: Problem) => void>();
  const failed = (p: Problem) => (e: unknown) => {
    if (closing || !auth.currentUser) return;
    console.error(`Firestore ${p} failed:`, (e as { code?: string })?.code);
    problemListeners.forEach(l => l(p));
  };
  const usesPassword = () => {
    const ids = auth.currentUser?.providerData.map(p => p.providerId) ?? [];
    return ids.includes('password') && !ids.includes('google.com');
  };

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
    onProblem(cb) { problemListeners.add(cb); return () => { problemListeners.delete(cb); }; },
    async exportData(uid) {
      const [settings, all] = await Promise.all([getDocFromServer(settingsRef(uid)), getDocsFromServer(collection(db, 'users', uid, 'days'))]);
      return {
        settings: settings.exists() ? (settings.data() as Partial<Settings>) : null,
        days: Object.fromEntries(all.docs.map(d => [d.id, d.data() as DayEntry])),
      };
    },
    needsPassword: usesPassword,
    async deleteAccount(password) {
      const user = auth.currentUser;
      if (!user) return;
      // Confirm first: Firebase refuses to delete an account after an old sign-in, and by then the entries would be gone.
      if (usesPassword()) await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, password));
      else await reauthenticateWithPopup(user, new GoogleAuthProvider());
      closing = true;
      try {
        await pushApi.disable(user.uid).catch(() => {});
        const days = (await getDocsFromServer(collection(db, 'users', user.uid, 'days'))).docs.map(d => d.ref);
        const refs = [...days, settingsRef(user.uid), doc(db, 'users', user.uid, 'meta', 'push')];
        for (let i = 0; i < refs.length; i += 400) { // a batch holds at most 500
          const batch = writeBatch(db);
          refs.slice(i, i + 400).forEach(r => batch.delete(r));
          await batch.commit();
        }
        await deleteUser(user);
      } catch (e) { closing = false; throw e; }
      // The account is gone; clearing this device must not turn that into an error.
      await terminate(db).then(() => clearIndexedDbPersistence(db)).catch(() => {});
      Object.keys(localStorage).filter(k => k.startsWith('ht:') && k !== 'ht:lang').forEach(k => localStorage.removeItem(k));
    },
    watchSettings(uid, cb) {
      return onSnapshot(settingsRef(uid), s => { if (!closing) cb(s.exists() ? (s.data() as Partial<Settings>) : null); }, failed('load'));
    },
    async saveSettings(uid, patch) { await setDoc(settingsRef(uid), clean(patch), { merge: true }).catch(failed('save')); },
    watchDay(uid, key, cb) {
      return onSnapshot(dayRef(uid, key), s => cb((s.data() as DayEntry) ?? {}), failed('load'));
    },
    async saveDay(uid, key, patch) {
      touch(uid);
      // Firestore merge deep-merges maps and replaces arrays — same contract as localRepo.
      await setDoc(dayRef(uid, key), clean(patch), { merge: true }).catch(failed('save'));
    },
    watchRange(uid, from, to, cb) {
      const q = query(collection(db, 'users', uid, 'days'),
        where(documentId(), '>=', from), where(documentId(), '<=', to));
      return onSnapshot(q, snap => {
        const out: Record<string, DayEntry> = {};
        snap.forEach(d => { out[d.id] = d.data() as DayEntry; });
        cb(out);
      }, failed('load'));
    },
  };
}
