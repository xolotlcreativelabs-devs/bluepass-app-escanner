/**
 * Rutas del backend para el personal de acceso (rol "staff"):
 *   GET  /staff/events                              eventos asignados (CK-02)
 *   POST /staff/events/{eventId}/validate-qr        validar un QR (CK-03 a CK-05)
 *   GET  /staff/events/{eventId}/access-counts      vendidos, usados, pendientes (CK-06)
 *   GET  /staff/events/{eventId}/scan-history       escaneos de todo el personal
 * Y rutas públicas para completar la información:
 *   GET  /events/{id}                               imagen del evento
 *   GET  /events/{id}/ticket-types                  nombre de cada tipo de boleto
 */
import type { AssignedEvent, ScanOutcome, ScanRecord } from '../data/types';
import { ApiError, apiRequest } from './apiClient';

type ApiStaffEvent = {
  id: string;
  name: string | null;
  venue: string | null;
  date: string | null;
  endAt: string | null;
  status: string | null;
};

type ApiCounts = {
  sold: number;
  used: number;
  pending: number;
};

export type AccessCounts = ApiCounts;

const eventPath = (eventId: string) => `/events/${encodeURIComponent(eventId)}`;
const staffEventPath = (eventId: string) =>
  `/staff/events/${encodeURIComponent(eventId)}`;

const toMs = (iso: string | null | undefined) => {
  if (!iso) {
    return undefined;
  }
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? undefined : ms;
};

/** Imágenes ya consultadas, para no pedirlas en cada actualización. */
const imageCache = new Map<string, string | null>();

/** Imagen de portada del evento (ruta pública). Si falla, sin imagen. */
async function fetchImageUrl(eventId: string): Promise<string | null> {
  if (imageCache.has(eventId)) {
    return imageCache.get(eventId) ?? null;
  }
  try {
    const response = await apiRequest<{ event?: { imageUrl?: string | null } }>(
      eventPath(eventId),
    );
    const url = response.event?.imageUrl ?? null;
    imageCache.set(eventId, url);
    return url;
  } catch {
    // No se guarda: se vuelve a intentar en la siguiente actualización.
    return null;
  }
}

/** Eventos con asignación activa para el personal que inició sesión. */
export async function fetchAssignedEvents(
  token: string,
): Promise<AssignedEvent[]> {
  const response = await apiRequest<{ events: ApiStaffEvent[] }>(
    '/staff/events',
    { token },
  );
  const events = response.events
    .map(event => ({ event, startsAt: toMs(event.date) }))
    .filter(
      (item): item is { event: ApiStaffEvent; startsAt: number } =>
        item.startsAt !== undefined,
    );

  const images = await Promise.all(
    events.map(({ event }) => fetchImageUrl(event.id)),
  );

  return events.map(({ event, startsAt }, index) => ({
    id: event.id,
    name: event.name ?? 'Evento',
    venue: event.venue ?? 'Recinto por confirmar',
    startsAt,
    endsAt: toMs(event.endAt),
    imageUrl: images[index],
    sold: null,
    used: null,
  }));
}

export async function fetchAccessCounts(
  token: string,
  eventId: string,
): Promise<AccessCounts> {
  const response = await apiRequest<{ counts: ApiCounts }>(
    `${staffEventPath(eventId)}/access-counts`,
    { token },
  );
  return response.counts;
}

/** Nombres de los tipos de boleto del evento: { idTipo: "Platino VIP" }. */
export async function fetchTicketTypeNames(
  eventId: string,
): Promise<Record<string, string>> {
  const response = await apiRequest<{
    ticketTypes: { id: string; name: string | null }[];
  }>(`${eventPath(eventId)}/ticket-types`);
  return Object.fromEntries(
    response.ticketTypes.map(type => [type.id, type.name ?? 'Boleto']),
  );
}

export type QrValidation = {
  outcome: ScanOutcome;
  /** Código interno del servidor: ACCESS_GRANTED, ALREADY_USED… */
  reason: string;
  /** Explicación para el personal, si el motivo lo necesita */
  detail?: string;
  ticketId?: string;
  ticketTypeId?: string;
  /** Conteo actualizado que el servidor manda con cada validación */
  counts?: AccessCounts;
};

type ApiValidation = {
  accepted?: boolean;
  reason?: string;
  message?: string;
  ticket?: {
    id?: string;
    ticketTypeId?: string;
  };
  counts?: ApiCounts | null;
};

/** Motivos de rechazo del backend y cómo se muestran en la app. */
const REASONS: Record<string, { outcome: ScanOutcome; detail?: string }> = {
  ALREADY_USED: { outcome: 'used' },
  TICKET_CANCELLED: { outcome: 'cancelled' },
  TICKET_NOT_FOUND: { outcome: 'not_found' },
  INVALID_QR: {
    outcome: 'not_found',
    detail: 'El código no corresponde a un boleto de BluePass.',
  },
  WRONG_EVENT: { outcome: 'wrong_event' },
  ACCESS_NOT_STARTED: {
    outcome: 'denied',
    detail: 'El acceso a este evento todavía no comienza.',
  },
  ACCESS_EXPIRED: {
    outcome: 'denied',
    detail: 'El horario de acceso de este evento ya terminó.',
  },
  EVENT_UNAVAILABLE: {
    outcome: 'denied',
    detail: 'El evento no está disponible para accesos.',
  },
  ORDER_NOT_ELIGIBLE: {
    outcome: 'denied',
    detail: 'El pedido de este boleto no está pagado o no permite el acceso.',
  },
  INVALID_TICKET_STATUS: {
    outcome: 'denied',
    detail: 'El boleto no está disponible para entrar.',
  },
  INCONSISTENT_TICKET: {
    outcome: 'denied',
    detail: 'El boleto necesita revisión. Pide apoyo a tu supervisor.',
  },
  EVENT_NOT_AUTHORIZED: {
    outcome: 'denied',
    detail: 'No tienes una asignación activa para este evento.',
  },
  STAFF_NOT_AUTHORIZED: {
    outcome: 'denied',
    detail: 'Tu cuenta no tiene permiso para validar boletos.',
  },
  AUTHENTICATION_REQUIRED: {
    outcome: 'denied',
    detail: 'Tu sesión expiró. Cierra sesión y vuelve a entrar.',
  },
  INVALID_IDENTIFIER: {
    outcome: 'denied',
    detail: 'El evento no es válido. Vuelve a elegirlo en Inicio.',
  },
};

function fromPayload(payload: ApiValidation): QrValidation {
  const reason = payload.reason ?? 'UNKNOWN';
  const counts = payload.counts ?? undefined;
  if (payload.accepted) {
    return {
      outcome: 'valid',
      reason,
      ticketId: payload.ticket?.id,
      ticketTypeId: payload.ticket?.ticketTypeId,
      counts,
    };
  }
  const known = REASONS[reason];
  return {
    outcome: known?.outcome ?? 'denied',
    reason,
    detail: known ? known.detail : payload.message,
    counts,
  };
}

/**
 * Envía el texto del QR al servidor. El servidor marca el boleto como usado
 * una sola vez y guarda la hora y quién lo validó.
 * Si no hay respuesta (sin internet, servidor caído o saturado), devuelve
 * "offline": el acceso NO se confirma (CK-07).
 */
export async function validateQr(
  token: string,
  eventId: string,
  qrValue: string,
): Promise<QrValidation> {
  try {
    const response = await apiRequest<ApiValidation>(
      `${staffEventPath(eventId)}/validate-qr`,
      { method: 'POST', token, body: { qrValue } },
    );
    return fromPayload(response);
  } catch (error) {
    const httpRejection =
      error instanceof ApiError &&
      error.kind === 'http' &&
      error.status !== undefined &&
      error.status < 500 &&
      error.status !== 429;
    if (httpRejection && error.details) {
      return fromPayload(error.details as ApiValidation);
    }
    return { outcome: 'offline', reason: 'NO_RESPONSE' };
  }
}

type ApiScan = {
  id: string;
  ticketId: string | null;
  scannedAt: string;
  result: 'accepted' | 'used' | 'cancelled' | 'invalid' | 'wrong_event';
  reason: string | null;
};

export type ScanHistoryPage = {
  records: ScanRecord[];
  /** Para pedir la siguiente página; null si ya no hay más */
  nextCursor: string | null;
};

/** Resultado del historial del servidor → cómo se muestra en la app. */
function historyOutcome(scan: ApiScan): {
  outcome: ScanOutcome;
  detail?: string;
} {
  switch (scan.result) {
    case 'accepted':
      return { outcome: 'valid' };
    case 'used':
      return { outcome: 'used' };
    case 'cancelled':
      return { outcome: 'cancelled' };
    case 'wrong_event':
      return { outcome: 'wrong_event' };
    default: {
      const known = scan.reason ? REASONS[scan.reason] : undefined;
      return known ?? { outcome: 'not_found' };
    }
  }
}

/**
 * Escaneos del evento hechos por todo el personal, del más reciente al más
 * antiguo, de 20 en 20. El servidor no manda quién escaneó ni el titular.
 */
export async function fetchScanHistory(
  token: string,
  eventId: string,
  cursor?: string | null,
): Promise<ScanHistoryPage> {
  const response = await apiRequest<{
    scans: ApiScan[];
    pagination?: { hasNextPage?: boolean; nextCursor?: string | null };
  }>(`${staffEventPath(eventId)}/scan-history`, {
    token,
    query: cursor ? { limit: 20, cursor } : { limit: 20 },
  });
  const records: ScanRecord[] = [];
  response.scans.forEach(scan => {
    const scannedAt = toMs(scan.scannedAt);
    if (scannedAt === undefined) {
      return;
    }
    const { outcome, detail } = historyOutcome(scan);
    records.push({
      id: scan.id,
      code: scan.ticketId ?? '',
      eventId,
      outcome,
      detail,
      scannedAt,
      staffName: '',
    });
  });
  return {
    records,
    nextCursor: response.pagination?.hasNextPage
      ? (response.pagination.nextCursor ?? null)
      : null,
  };
}
