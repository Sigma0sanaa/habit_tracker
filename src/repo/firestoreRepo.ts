import { initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, onSnapshot, collection, query, where, documentId,
} from 'firebase/firestore';
import type { DayEntry, Settings } from '../types';
import type { Repo } from './types';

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

  return {
    mode: 'firebase',
    onUser(cb) {
      return onAuthStateChanged(auth, u =>
        cb(u ? { uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL } : null));
    },
    async signInGoogle() { await signInWithPopup(auth, new GoogleAuthProvider()); },
    async signInEmail(email, password, create) {
      if (create) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    },
    async signOut() { await signOut(auth); },
    watchSettings(uid, cb) {
      return onSnapshot(settingsRef(uid), s => cb(s.exists() ? (s.data() as Partial<Settings>) : null));
    },
    async saveSettings(uid, patch) { await setDoc(settingsRef(uid), clean(patch), { merge: true }); },
    watchDay(uid, key, cb) {
      return onSnapshot(dayRef(uid, key), s => cb((s.data() as DayEntry) ?? {}));
    },
    async saveDay(uid, key, patch) {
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
