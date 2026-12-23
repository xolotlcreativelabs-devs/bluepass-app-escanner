/**
 * Configuración de Firebase (los mismos valores de la app de compradores).
 * Se leen del archivo .env. Si faltan, el escáner usa datos de ejemplo.
 */
import {
  FIREBASE_API_KEY,
  FIREBASE_APP_ID,
  FIREBASE_AUTH_DOMAIN,
  FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET,
} from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';

const firebaseConfig = {
  apiKey: FIREBASE_API_KEY?.trim(),
  authDomain: FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: FIREBASE_PROJECT_ID?.trim(),
  storageBucket: FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: FIREBASE_APP_ID?.trim(),
};

/** true cuando el .env trae los datos mínimos para conectarse. */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId,
);

/**
 * `getReactNativePersistence` existe en la versión para React Native de
 * firebase/auth, pero los tipos de TypeScript solo describen la versión web.
 */
const { getReactNativePersistence } = FirebaseAuth as unknown as {
  getReactNativePersistence: (
    storage: typeof AsyncStorage,
  ) => FirebaseAuth.Persistence;
};

let authInstance: FirebaseAuth.Auth | undefined;

/** Instancia de Firebase Auth; la sesión se guarda en el teléfono. */
export function getFirebaseAuth(): FirebaseAuth.Auth {
  if (!isFirebaseConfigured) {
    throw new Error('Falta la configuración de Firebase en el archivo .env');
  }
  if (!authInstance) {
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    authInstance = FirebaseAuth.initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
    authInstance.languageCode = 'es';
  }
  return authInstance;
}
