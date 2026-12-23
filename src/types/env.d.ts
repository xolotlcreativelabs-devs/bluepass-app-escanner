/**
 * Variables del archivo .env (las lee react-native-dotenv al compilar).
 * El .env no se sube a GitHub; usa .env.example como guía.
 * Después de cambiar el .env hay que correr: npm start -- --reset-cache
 */
declare module '@env' {
  export const FIREBASE_API_KEY: string | undefined;
  export const FIREBASE_AUTH_DOMAIN: string | undefined;
  export const FIREBASE_PROJECT_ID: string | undefined;
  export const FIREBASE_STORAGE_BUCKET: string | undefined;
  export const FIREBASE_MESSAGING_SENDER_ID: string | undefined;
  export const FIREBASE_APP_ID: string | undefined;
  /** ID de cliente web de Google, para "Continuar con Google" */
  export const GOOGLE_WEB_CLIENT_ID: string | undefined;
  /** Opcional: dirección de la API (por defecto http://127.0.0.1:8000/api) */
  export const API_URL: string | undefined;
}
