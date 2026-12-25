import admin from 'firebase-admin';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { env } from './env';
import { logger } from '../shared/utils/logger';
import { InternalServerError } from '../shared/errors/AppError';

export { FieldValue, FieldPath, Timestamp } from 'firebase-admin/firestore';

let firebaseInitialized = false;

function initializeFirebase(): void {
  if (admin.apps.length > 0) {
    firebaseInitialized = true;
    return;
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      // Keys copied into .env often contain escaped "\n" sequences.
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });
  firebaseInitialized = true;
}

try {
  initializeFirebase();
  logger.info('Firebase Admin SDK initialized', {
    projectId: env.FIREBASE_PROJECT_ID,
  });
} catch (error) {
  firebaseInitialized = false;
  logger.error(
    'Failed to initialize Firebase Admin SDK. Firestore-backed endpoints will return errors until FIREBASE_* variables are configured correctly.',
    { error: error instanceof Error ? error.message : 'Unknown error' },
  );
}

export function isFirebaseInitialized(): boolean {
  return firebaseInitialized;
}

export function getDb(): Firestore {
  if (!firebaseInitialized) {
    throw new InternalServerError(
      'Firebase Admin SDK is not initialized. Check the FIREBASE_* environment variables.',
    );
  }
  return getFirestore();
}
