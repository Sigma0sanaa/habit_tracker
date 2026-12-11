import type { Repo } from './types';
import { createLocalRepo } from './localRepo';

const env = import.meta.env;
export const firebaseConfig = env.VITE_FIREBASE_API_KEY
  ? {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    }
  : null;

let repoPromise: Promise<Repo> | null = null;

/** Firestore when configured, otherwise localStorage (dev / offline-only). */
export function getRepo(): Promise<Repo> {
  if (!repoPromise) {
    repoPromise = firebaseConfig
      ? import('./firestoreRepo').then(m => m.createFirestoreRepo(firebaseConfig))
      : Promise.resolve(createLocalRepo());
  }
  return repoPromise;
}
