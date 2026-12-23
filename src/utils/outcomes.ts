import {
  Ban,
  Check,
  CircleAlert,
  ShieldX,
  TriangleAlert,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react-native';

import type { ScanOutcome, ScanRecord } from '../data/types';
import { colors } from '../theme';
import { formatTime } from './format';

type OutcomeStyle = {
  /** Título grande en Resultado */
  title: string;
  /** Texto debajo del título */
  message: string;
  /** Etiqueta corta en el Historial */
  badge: string;
  icon: LucideIcon;
  color: string;
  background: string;
  /** true si el personal puede dejar pasar a la persona */
  allowed: boolean;
};

/** Cómo se muestra cada resultado de validación (CK-04). */
export const OUTCOME: Record<ScanOutcome, OutcomeStyle> = {
  valid: {
    title: 'Acceso autorizado',
    message: 'Control de aforo verificado con éxito',
    badge: 'Autorizado',
    icon: Check,
    color: colors.success,
    background: colors.successBackground,
    allowed: true,
  },
  used: {
    title: 'Boleto ya utilizado',
    message: 'Este boleto ya registró su ingreso. No permitas el acceso.',
    badge: 'Ya utilizado',
    icon: CircleAlert,
    color: colors.error,
    background: colors.errorBackground,
    allowed: false,
  },
  cancelled: {
    title: 'Boleto cancelado',
    message: 'Este boleto fue cancelado y ya no es válido.',
    badge: 'Cancelado',
    icon: Ban,
    color: colors.error,
    background: colors.errorBackground,
    allowed: false,
  },
  not_found: {
    title: 'Boleto no encontrado',
    message: 'El código no corresponde a ningún boleto de BluePass.',
    badge: 'No válido',
    icon: X,
    color: colors.error,
    background: colors.errorBackground,
    allowed: false,
  },
  wrong_event: {
    title: 'Evento incorrecto',
    message: 'Este boleto es de otro evento. No permitas el acceso.',
    badge: 'Otro evento',
    icon: TriangleAlert,
    color: colors.warning,
    background: colors.warningBackground,
    allowed: false,
  },
  denied: {
    title: 'Acceso denegado',
    message: 'El servidor no autorizó este acceso. No permitas la entrada.',
    badge: 'Rechazado',
    icon: ShieldX,
    color: colors.error,
    background: colors.errorBackground,
    allowed: false,
  },
  offline: {
    title: 'Sin respuesta del servidor',
    message:
      'No se pudo validar el boleto. No permitas el acceso y vuelve a intentarlo.',
    badge: 'Sin validar',
    icon: WifiOff,
    color: colors.neutral,
    background: colors.neutralBackground,
    allowed: false,
  },
};

/** Línea de detalle para los rechazos en el Historial y en Resultado. */
export function outcomeDetail(record: ScanRecord): string | undefined {
  if (record.detail) {
    return record.detail;
  }
  switch (record.outcome) {
    case 'used':
      return record.firstUsedAt
        ? `Primer ingreso a las ${formatTime(record.firstUsedAt)}`
        : 'El boleto ya había ingresado';
    case 'cancelled':
      return 'Boleto cancelado por el organizador';
    case 'not_found':
      return 'Código no registrado';
    case 'wrong_event':
      return record.otherEventName
        ? `Es de ${record.otherEventName}`
        : 'Pertenece a otro evento';
    case 'denied':
      return 'Acceso no autorizado';
    case 'offline':
      return 'Sin conexión con el servidor';
    default:
      return undefined;
  }
}
