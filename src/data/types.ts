/** Persona del personal de acceso con sesión iniciada. */
export type StaffUser = {
  id: string;
  name: string;
  email: string;
};

/** Evento asignado al personal, con su puerta y su conteo de accesos. */
export type AssignedEvent = {
  id: string;
  name: string;
  venue: string;
  /** Fecha y hora de inicio, en milisegundos */
  startsAt: number;
  /** Puerta o acceso que le toca al personal: "Puerta 1" */
  gate: string;
  imageUrl: string | null;
  /** Boletos vendidos (válidos o ya usados) */
  sold: number;
  /** Entradas que ya ingresaron */
  used: number;
};

export type TicketStatus = 'valid' | 'used' | 'cancelled';

/** Boleto individual, como lo guarda el servidor. */
export type Ticket = {
  /** Lo que trae el QR y lo que se escribe en "Código manual" */
  code: string;
  eventId: string;
  holder: string;
  ticketType: string;
  status: TicketStatus;
  /** Hora del primer ingreso, si ya se usó */
  usedAt?: number;
  /** Quién registró el ingreso */
  usedBy?: string;
};

/**
 * Resultado de una validación (CK-04):
 * - valid: acceso autorizado, el boleto queda como usado.
 * - used: el boleto ya había ingresado.
 * - cancelled: el boleto fue cancelado (por ejemplo, por devolución).
 * - not_found: el código no corresponde a ningún boleto.
 * - wrong_event: el boleto es de otro evento.
 * - offline: no hubo respuesta del servidor; no se confirma el acceso (CK-07).
 */
export type ScanOutcome =
  | 'valid'
  | 'used'
  | 'cancelled'
  | 'not_found'
  | 'wrong_event'
  | 'offline';

/** Un escaneo registrado en el historial. */
export type ScanRecord = {
  id: string;
  code: string;
  eventId: string;
  outcome: ScanOutcome;
  scannedAt: number;
  /** Personal que escaneó */
  staffName: string;
  holder?: string;
  ticketType?: string;
  /** Para "Ya utilizado": hora y responsable del primer ingreso */
  firstUsedAt?: number;
  firstUsedBy?: string;
  /** Para "Evento incorrecto": a qué evento pertenece */
  otherEventName?: string;
};
