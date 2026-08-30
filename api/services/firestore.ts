import { readFileSync } from 'node:fs';
import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import { getFirestore as adminGetFirestore, type Firestore } from 'firebase-admin/firestore';

let firestore: Firestore | null = null;

function initApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const projectId = process.env.FIREBASE_PROJECT_ID ?? 'maya-knox';
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (credPath) {
    const serviceAccount = JSON.parse(readFileSync(credPath, 'utf8')) as Record<string, string>;
    return initializeApp({
      credential: cert(serviceAccount),
      projectId,
    });
  }

  return initializeApp({ projectId });
}

export function getFirestore(): Firestore {
  if (!firestore) {
    initApp();
    firestore = adminGetFirestore();
  }
  return firestore;
}
