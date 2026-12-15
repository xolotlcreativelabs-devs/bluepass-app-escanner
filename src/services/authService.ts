/**
 * Inicio de sesión del personal de acceso (CK-01).
 * Por ahora es simulado. Al conectar el backend se usará Firebase
 * Authentication y la API validará que la cuenta tenga rol "staff".
 */
import { DEMO_ACCOUNT, SAMPLE_STAFF } from '../data/sampleData';
import type { StaffUser } from '../data/types';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export type SignInResult =
  | { ok: true; user: StaffUser }
  | { ok: false; message: string };

export async function signIn(
  email: string,
  password: string,
): Promise<SignInResult> {
  await wait(800);
  const sameEmail =
    email.trim().toLowerCase() === DEMO_ACCOUNT.email.toLowerCase();
  if (!sameEmail || password !== DEMO_ACCOUNT.password) {
    return {
      ok: false,
      message: 'El correo o la contraseña no son correctos.',
    };
  }
  return { ok: true, user: SAMPLE_STAFF };
}

/**
 * Envía el enlace para cambiar la contraseña. La respuesta es la misma
 * exista o no la cuenta, para no revelar qué correos están registrados.
 */
export async function requestPasswordReset(_email: string) {
  await wait(800);
}
