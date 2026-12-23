/**
 * Cliente HTTP de la API de BluePass. Todas las peticiones pasan por aquí
 * para tener el mismo tiempo de espera, los mismos encabezados y los
 * mismos mensajes de error en toda la app (AM-08).
 */
import { API_TIMEOUT_MS, API_URL } from '../config/api';

export type ApiErrorKind =
  /** Sin conexión o el servidor no respondió */
  | 'network'
  /** La petición tardó demasiado */
  | 'timeout'
  /** El servidor respondió con un error (4xx o 5xx) */
  | 'http';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  /** Errores de validación de Laravel, por campo */
  readonly errors?: Record<string, string[]>;
  /** Respuesta completa del servidor, para datos extra (por ejemplo, `available`) */
  readonly details?: Record<string, unknown>;

  constructor(
    kind: ApiErrorKind,
    message: string,
    status?: number,
    errors?: Record<string, string[]>,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.errors = errors;
    this.details = details;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** Parámetros de la URL; los vacíos se omiten */
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  /** idToken de Firebase para las rutas protegidas */
  token?: string;
  headers?: Record<string, string>;
};

const buildUrl = (path: string, query?: RequestOptions['query']) => {
  const params = Object.entries(query ?? {})
    .filter(([, value]) => value !== undefined && value !== '')
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
    )
    .join('&');
  return `${API_URL}${path}${params ? `?${params}` : ''}`;
};

/** Hace una petición a la API y devuelve el JSON de la respuesta. */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(options.body !== undefined
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...options.headers,
      },
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    throw new ApiError(
      aborted ? 'timeout' : 'network',
      aborted
        ? 'El servidor tardó demasiado en responder.'
        : 'No se pudo conectar con BluePass.',
    );
  } finally {
    clearTimeout(timer);
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // Respuesta sin cuerpo JSON.
  }

  if (!response.ok) {
    const payload = (data ?? {}) as {
      message?: string;
      errors?: Record<string, string[]>;
    };
    throw new ApiError(
      'http',
      payload.message ?? 'Ocurrió un error en el servidor.',
      response.status,
      payload.errors,
      data && typeof data === 'object'
        ? (data as Record<string, unknown>)
        : undefined,
    );
  }

  return data as T;
}

/** Mensaje para mostrar al usuario según el tipo de error. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.kind === 'network') {
      return 'No pudimos conectarnos. Revisa tu conexión a internet e inténtalo de nuevo.';
    }
    if (error.kind === 'timeout') {
      return 'El servidor está tardando en responder. Inténtalo de nuevo.';
    }
    if (error.status === 429) {
      return 'Hiciste demasiadas solicitudes seguidas. Espera un momento e inténtalo de nuevo.';
    }
    if (error.status !== undefined && error.status >= 500) {
      return 'Tuvimos un problema en el servidor. Inténtalo más tarde.';
    }
    return error.message;
  }
  return 'Ocurrió un error inesperado.';
}
