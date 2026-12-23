/**
 * Iniciar sesión con Google (botón "Continuar con Google").
 *
 * Google Sign-In nativo entrega un token de Google; con él la app entra a
 * Firebase y después el backend confirma que la cuenta es de personal.
 *
 * Requiere en el .env el "ID de cliente web" del proyecto de Firebase
 * (el mismo que usa la app de compradores) y que la app Android
 * com.bluepassescaner esté registrada en Firebase con las huellas SHA-1
 * y SHA-256 de la llave de pruebas.
 */
import { GOOGLE_WEB_CLIENT_ID } from '@env';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const webClientId = GOOGLE_WEB_CLIENT_ID?.trim();

/** true cuando el .env trae el ID de cliente web de Google. */
export const isGoogleConfigured = Boolean(webClientId);

let configured = false;

/** Prepara Google Sign-In una sola vez, antes del primer uso. */
export function configureGoogleSignIn() {
  if (configured || !webClientId) {
    return;
  }
  GoogleSignin.configure({ webClientId });
  configured = true;
}
