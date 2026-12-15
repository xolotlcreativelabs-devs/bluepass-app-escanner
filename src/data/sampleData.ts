/**
 * Datos de ejemplo mientras el escáner no está conectado al backend.
 * Los nombres y eventos son los del diseño en Figma.
 *
 * Boletos para probar con "Código manual" en Solaris Synth Symphony:
 *   TKT-8891-A12  Acceso autorizado (Carlos Mendoza)
 *   TKT-8891-A13  Acceso autorizado (Mariana Gómez)
 *   TKT-7612-C04  Ya utilizado
 *   TKT-5530-B07  Cancelado
 *   TKT-3105-E21  Evento incorrecto (es de EDC Electrolight)
 *   TKT-0000-X00  No encontrado (cualquier otro código)
 */
import type { AssignedEvent, ScanRecord, StaffUser, Ticket } from './types';

/** Cuenta de prueba para iniciar sesión. */
export const DEMO_ACCOUNT = {
  email: 'rodrigo.soto@bluepass.mx',
  password: 'BluePass2026',
};

export const SAMPLE_STAFF: StaffUser = {
  id: 'staff-rodrigo',
  name: 'Rodrigo Soto',
  email: DEMO_ACCOUNT.email,
};

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/** Hoy a la hora indicada, para que siempre haya un evento activo. */
function todayAt(hours: number, minutes = 0) {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.getTime();
}

const START_TODAY = todayAt(19);

export const SAMPLE_EVENTS: AssignedEvent[] = [
  {
    id: 'evt-solaris',
    name: 'Solaris Synth Symphony',
    venue: 'Palacio de los Deportes, CDMX',
    startsAt: START_TODAY,
    gate: 'Puerta 1',
    imageUrl: null,
    sold: 1500,
    used: 1424,
  },
  {
    id: 'evt-edc',
    name: 'EDC Electrolight Apex 2025',
    venue: 'Autódromo Hnos. Rodríguez',
    startsAt: todayAt(14) + 8 * DAY,
    gate: 'Acceso General 3',
    imageUrl: null,
    sold: 8200,
    used: 0,
  },
  {
    id: 'evt-fantasma',
    name: 'El Fantasma de la Ópera',
    venue: 'Teatro Telcel',
    startsAt: todayAt(20) + 21 * DAY,
    gate: 'Lobby principal',
    imageUrl: null,
    sold: 640,
    used: 0,
  },
];

/** Minutos antes de ahora, para que el historial se vea reciente. */
const ago = (minutes: number) => Date.now() - minutes * MINUTE;

export const SAMPLE_TICKETS: Ticket[] = [
  // Por validar
  {
    code: 'TKT-8891-A12',
    eventId: 'evt-solaris',
    holder: 'Carlos Mendoza',
    ticketType: 'Platino VIP',
    status: 'valid',
  },
  {
    code: 'TKT-8891-A13',
    eventId: 'evt-solaris',
    holder: 'Mariana Gómez',
    ticketType: 'Cancha A',
    status: 'valid',
  },
  {
    code: 'TKT-9912-K01',
    eventId: 'evt-solaris',
    holder: 'Sofía Valdés',
    ticketType: 'Platino VIP',
    status: 'valid',
  },
  {
    code: 'TKT-2045-B18',
    eventId: 'evt-solaris',
    holder: 'Luis Hernández',
    ticketType: 'General',
    status: 'valid',
  },
  // Ya ingresaron (aparecen en el historial)
  {
    code: 'TKT-4410-A01',
    eventId: 'evt-solaris',
    holder: 'Regina Flores',
    ticketType: 'Platino VIP',
    status: 'used',
    usedAt: ago(4),
    usedBy: 'Rodrigo Soto',
  },
  {
    code: 'TKT-4410-A02',
    eventId: 'evt-solaris',
    holder: 'Hugo Navarro',
    ticketType: 'Cancha A',
    status: 'used',
    usedAt: ago(5),
    usedBy: 'Rodrigo Soto',
  },
  {
    code: 'TKT-7612-C04',
    eventId: 'evt-solaris',
    holder: 'Daniel Ortiz',
    ticketType: 'General',
    status: 'used',
    usedAt: ago(36),
    usedBy: 'Laura Peña',
  },
  {
    code: 'TKT-3388-K07',
    eventId: 'evt-solaris',
    holder: 'Valeria Cruz',
    ticketType: 'Platino VIP',
    status: 'used',
    usedAt: ago(7),
    usedBy: 'Rodrigo Soto',
  },
  // Cancelado por devolución
  {
    code: 'TKT-5530-B07',
    eventId: 'evt-solaris',
    holder: 'Paola Ruiz',
    ticketType: 'General',
    status: 'cancelled',
  },
  // De otro evento
  {
    code: 'TKT-3105-E21',
    eventId: 'evt-edc',
    holder: 'Diego Castro',
    ticketType: 'General',
    status: 'valid',
  },
];

/** Últimos escaneos de la puerta, del más reciente al más antiguo. */
export const SAMPLE_HISTORY: ScanRecord[] = [
  {
    id: 'scan-5',
    code: 'TKT-4410-A01',
    eventId: 'evt-solaris',
    outcome: 'valid',
    scannedAt: ago(4),
    staffName: 'Rodrigo Soto',
    holder: 'Regina Flores',
    ticketType: 'Platino VIP',
  },
  {
    id: 'scan-4',
    code: 'TKT-4410-A02',
    eventId: 'evt-solaris',
    outcome: 'valid',
    scannedAt: ago(5),
    staffName: 'Rodrigo Soto',
    holder: 'Hugo Navarro',
    ticketType: 'Cancha A',
  },
  {
    id: 'scan-3',
    code: 'TKT-7612-C04',
    eventId: 'evt-solaris',
    outcome: 'used',
    scannedAt: ago(6),
    staffName: 'Rodrigo Soto',
    holder: 'Daniel Ortiz',
    ticketType: 'General',
    firstUsedAt: ago(36),
    firstUsedBy: 'Laura Peña',
  },
  {
    id: 'scan-2',
    code: 'TKT-3388-K07',
    eventId: 'evt-solaris',
    outcome: 'valid',
    scannedAt: ago(7),
    staffName: 'Rodrigo Soto',
    holder: 'Valeria Cruz',
    ticketType: 'Platino VIP',
  },
  {
    id: 'scan-1',
    code: 'TKT-0041-X99',
    eventId: 'evt-solaris',
    outcome: 'not_found',
    scannedAt: ago(9),
    staffName: 'Rodrigo Soto',
  },
];
