/**
 * Validación de boletos (CK-03 a CK-05).
 * Por ahora usa los boletos de ejemplo. Al conectar el backend, esta función
 * enviará el código a la API, que revisa boleto, evento y estado, y marca el
 * boleto como usado en una sola operación (con hora y responsable).
 */
import { SAMPLE_EVENTS, SAMPLE_TICKETS } from '../data/sampleData';
import type { ScanRecord, Ticket } from '../data/types';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** Copia local de los boletos de ejemplo, para poder marcarlos como usados. */
const tickets = new Map<string, Ticket>(
  SAMPLE_TICKETS.map(ticket => [ticket.code, { ...ticket }]),
);

let counter = 0;
const newId = () => `scan-${Date.now()}-${(counter += 1)}`;

/**
 * Limpia lo que trae el QR o lo que se escribió a mano:
 * quita espacios y "#", y pasa todo a mayúsculas.
 */
export function normalizeCode(raw: string) {
  return raw.trim().replace(/^#/, '').replace(/\s+/g, '').toUpperCase();
}

/** Formato de ID de entrada para "Código manual": TKT-8891-A12 */
export const MANUAL_CODE_PATTERN = /^[A-Z0-9]{3,}(-[A-Z0-9]+)*$/;

type Input = {
  eventId: string;
  code: string;
  staffName: string;
};

export async function validateTicket({
  eventId,
  code,
  staffName,
}: Input): Promise<ScanRecord> {
  await wait(700);
  const now = Date.now();
  const base = {
    id: newId(),
    code,
    eventId,
    scannedAt: now,
    staffName,
  };
  const ticket = tickets.get(code);

  if (!ticket) {
    return { ...base, outcome: 'not_found' };
  }
  const details = { holder: ticket.holder, ticketType: ticket.ticketType };

  if (ticket.eventId !== eventId) {
    const other = SAMPLE_EVENTS.find(event => event.id === ticket.eventId);
    return {
      ...base,
      ...details,
      outcome: 'wrong_event',
      otherEventName: other?.name,
    };
  }
  if (ticket.status === 'cancelled') {
    return { ...base, ...details, outcome: 'cancelled' };
  }
  if (ticket.status === 'used') {
    return {
      ...base,
      ...details,
      outcome: 'used',
      firstUsedAt: ticket.usedAt,
      firstUsedBy: ticket.usedBy,
    };
  }

  // Válido: se marca como usado una sola vez (CK-05).
  tickets.set(code, {
    ...ticket,
    status: 'used',
    usedAt: now,
    usedBy: staffName,
  });
  return { ...base, ...details, outcome: 'valid' };
}
