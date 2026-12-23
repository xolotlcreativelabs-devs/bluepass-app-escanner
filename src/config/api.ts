import { API_URL as ENV_API_URL } from '@env';

/**
 * Dirección de la API de Laravel (bluepass-web-backend).
 *
 * En desarrollo el backend corre en la computadora con `php artisan serve`.
 * Con el celular (o el emulador) conectado por USB, este comando hace que
 * 127.0.0.1:8000 del teléfono llegue a la computadora:
 *
 *   adb reverse tcp:8000 tcp:8000
 *
 * Para usar la IP de la red local u otro servidor, pon API_URL en el .env.
 */
const DEFAULT_API_URL = 'http://127.0.0.1:8000/api';

export const API_URL = (ENV_API_URL?.trim() || DEFAULT_API_URL).replace(
  /\/+$/,
  '',
);

/** Tiempo máximo de espera de una petición. */
export const API_TIMEOUT_MS = 15000;
