/**
 * Inicio de sesión del personal de acceso (CK-01).
 *
 * - Con el .env lleno: Firebase Authentication valida la contraseña (o la
 *   cuenta de Google) y POST /auth/session confirma con Laravel el perfil,
 *   que la cuenta esté activa y que su rol sea "staff".
 * - Sin .env: cuenta de ejemplo (ver sampleData.ts).
 *
 * Las cuentas del personal las crea el administrador; aquí no hay registro,
 * tampoco con Google: si la cuenta de Google no es de personal, se rechaza.
 */
import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { FirebaseError } from 'firebase/app';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';

import { getFirebaseAuth, isFirebaseConfigured } from '../config/firebase';
import { configureGoogleSignIn, isGoogleConfigured } from '../config/google';
import { DEMO_ACCOUNT, SAMPLE_STAFF } from '../data/sampleData';
import type { StaffUser } from '../data/types';
import { ApiError, apiRequest, errorMessage } from './apiClient';

/** 'firebase' con cuentas reales; 'simulated' con datos de ejemplo. */
export const authMode: 'firebase' | 'simulated' = isFirebaseConfigured
  ? 'firebase'
  : 'simulated';

export type SignInResult =
  | { ok: true; user: StaffUser }
  /** cancelled: la persona cerró la ventana de Google; no se muestra error */
  | { ok: false; message: string; cancelled?: boolean };

type ApiUser = {
  id: string;
  name: string;
  email: string;
  role?: string;
  status?: string;
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const NOT_STAFF =
  'Esta cuenta no es de personal de acceso. Si eres comprador, usa la app de BluePass.';

const PROFILE_NOT_FOUND =
  'No encontramos tu perfil de personal. Contacta al administrador.';

const GOOGLE_NOT_STAFF =
  'Esta cuenta de Google no está registrada como personal de acceso. Entra con el correo que te dio el administrador.';

const GOOGLE_UNAVAILABLE =
  'El acceso con Google aún no está disponible. Entra con tu correo y contraseña.';

/** En desarrollo, deja en la terminal de Metro el detalle de cada error. */
function logError(stage: string, error: unknown) {
  if (__DEV__) {
    const detail =
      error instanceof FirebaseError
        ? error.code
        : error instanceof ApiError
          ? `API ${error.kind} ${error.status ?? ''} ${error.message}`
          : String(error);
    console.warn(`[BluePass Acceso] ${stage}: ${detail}`);
  }
}

function firebaseMessage(error: unknown) {
  logError('Firebase', error);
  const code = error instanceof FirebaseError ? error.code : undefined;
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'El correo o la contraseña no son correctos.';
    case 'auth/user-disabled':
      return 'Esta cuenta está desactivada. Contacta al administrador.';
    case 'auth/too-many-requests':
      return 'Hiciste demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
    case 'auth/network-request-failed':
      return 'No pudimos conectarnos. Revisa tu conexión a internet.';
    case 'auth/account-exists-with-different-credential':
      return 'Este correo ya tiene una cuenta con contraseña. Entra con tu correo y contraseña.';
    default:
      return 'No pudimos iniciar sesión. Inténtalo de nuevo.';
  }
}

function apiMessage(error: unknown, notFound = PROFILE_NOT_FOUND) {
  logError('Backend', error);
  if (error instanceof ApiError && error.kind === 'http') {
    if (error.status === 404) {
      return notFound;
    }
    if (error.status === 403 || error.status === 401) {
      return error.message;
    }
  }
  return errorMessage(error);
}

/**
 * Cierra la sesión de Firebase (y la de Google, para que la próxima vez se
 * pueda elegir otra cuenta) sin interrumpir si algo falla.
 */
async function closeSession() {
  try {
    await firebaseSignOut(getFirebaseAuth());
  } catch {
    // No hay nada más que hacer.
  }
  if (isGoogleConfigured) {
    try {
      configureGoogleSignIn();
      await GoogleSignin.signOut();
    } catch {
      // No había sesión de Google.
    }
  }
}

const isConnectionError = (error: unknown) =>
  (error instanceof ApiError &&
    (error.kind === 'network' || error.kind === 'timeout')) ||
  (error instanceof FirebaseError &&
    error.code === 'auth/network-request-failed');

/**
 * Confirma con Laravel que la cuenta es de personal de acceso activo.
 * keepOnConnectionError: al abrir la app sin internet no se cierra la
 * sesión guardada, para que entre sola cuando vuelva la conexión.
 */
async function verifyStaff(
  user: User,
  keepOnConnectionError = false,
  notFound = PROFILE_NOT_FOUND,
): Promise<SignInResult> {
  let response: { user?: ApiUser };
  try {
    const idToken = await user.getIdToken(true);
    response = await apiRequest<{ user?: ApiUser }>('/auth/session', {
      method: 'POST',
      body: { idToken },
    });
  } catch (error) {
    if (!(keepOnConnectionError && isConnectionError(error))) {
      await closeSession();
    }
    return { ok: false, message: apiMessage(error, notFound) };
  }

  const profile = response.user;
  if (!profile) {
    await closeSession();
    return { ok: false, message: 'No pudimos confirmar tu cuenta.' };
  }
  if (profile.role !== 'staff') {
    await closeSession();
    return { ok: false, message: NOT_STAFF };
  }
  return {
    ok: true,
    user: { id: profile.id, name: profile.name, email: profile.email },
  };
}

export async function signIn(
  email: string,
  password: string,
): Promise<SignInResult> {
  if (authMode === 'simulated') {
    await wait(800);
    const sameEmail =
      email.trim().toLowerCase() === DEMO_ACCOUNT.email.toLowerCase();
    return sameEmail && password === DEMO_ACCOUNT.password
      ? { ok: true, user: SAMPLE_STAFF }
      : { ok: false, message: 'El correo o la contraseña no son correctos.' };
  }

  let user: User;
  try {
    const credential = await signInWithEmailAndPassword(
      getFirebaseAuth(),
      email.trim(),
      password,
    );
    user = credential.user;
  } catch (error) {
    return { ok: false, message: firebaseMessage(error) };
  }
  return verifyStaff(user);
}

/** Abre la ventana de Google y devuelve su token, o el motivo del fallo. */
async function requestGoogleToken(): Promise<
  { ok: true; idToken: string } | Extract<SignInResult, { ok: false }>
> {
  try {
    configureGoogleSignIn();
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) {
      return { ok: false, message: '', cancelled: true };
    }
    const idToken = response.data.idToken;
    if (!idToken) {
      logError(
        'Google',
        'Google no devolvió el token (revisa el ID de cliente web)',
      );
      return { ok: false, message: GOOGLE_UNAVAILABLE };
    }
    return { ok: true, idToken };
  } catch (error) {
    logError('Google', error instanceof Error ? error.message : error);
    if (isErrorWithCode(error)) {
      if (
        error.code === statusCodes.SIGN_IN_CANCELLED ||
        error.code === statusCodes.IN_PROGRESS
      ) {
        return { ok: false, message: '', cancelled: true };
      }
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        return {
          ok: false,
          message:
            'Para continuar con Google necesitas actualizar Google Play Services en tu teléfono.',
        };
      }
      // '10' = DEVELOPER_ERROR: la app (paquete + SHA-1) no está registrada
      // en Firebase o el ID de cliente web no es el correcto.
      if (String(error.code) === '10') {
        return { ok: false, message: GOOGLE_UNAVAILABLE };
      }
    }
    return {
      ok: false,
      message: 'No pudimos conectar con Google. Inténtalo de nuevo.',
    };
  }
}

/**
 * "Continuar con Google". Solo entra si la cuenta de Google ya es de
 * personal de acceso; no crea perfiles.
 */
export async function signInWithGoogle(): Promise<SignInResult> {
  if (authMode === 'simulated' || !isGoogleConfigured) {
    await wait(300);
    return { ok: false, message: GOOGLE_UNAVAILABLE };
  }

  const google = await requestGoogleToken();
  if (!google.ok) {
    return google;
  }

  let user: User;
  try {
    const credential = await signInWithCredential(
      getFirebaseAuth(),
      GoogleAuthProvider.credential(google.idToken),
    );
    user = credential.user;
  } catch (error) {
    await closeSession();
    return { ok: false, message: firebaseMessage(error) };
  }
  return verifyStaff(user, false, GOOGLE_NOT_STAFF);
}

/** Al abrir la app: recupera la sesión guardada en el teléfono, si la hay. */
export async function restoreSession(): Promise<StaffUser | null> {
  if (authMode === 'simulated') {
    return null;
  }
  try {
    const auth = getFirebaseAuth();
    await auth.authStateReady();
    if (!auth.currentUser) {
      return null;
    }
    const result = await verifyStaff(auth.currentUser, true);
    return result.ok ? result.user : null;
  } catch (error) {
    logError('Restaurar sesión', error);
    return null;
  }
}

export async function signOut() {
  if (authMode === 'firebase') {
    await closeSession();
  }
}

/** Token para las rutas protegidas de la API, o null sin sesión. */
export async function getIdToken(): Promise<string | null> {
  if (authMode === 'simulated') {
    return null;
  }
  const user = getFirebaseAuth().currentUser;
  return user ? user.getIdToken() : null;
}

/**
 * Envía el enlace para cambiar la contraseña. La respuesta es la misma
 * exista o no la cuenta, para no revelar qué correos están registrados.
 */
export async function requestPasswordReset(email: string) {
  if (authMode === 'simulated') {
    await wait(800);
    return;
  }
  await apiRequest('/auth/password-reset', {
    method: 'POST',
    body: { email },
  });
}
