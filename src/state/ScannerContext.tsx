import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useNetInfo } from '@react-native-community/netinfo';

import { SAMPLE_EVENTS, SAMPLE_HISTORY } from '../data/sampleData';
import type { AssignedEvent, ScanRecord } from '../data/types';
import { normalizeCode, validateTicket } from '../services/accessService';
import { isToday } from '../utils/format';
import { useSession } from './SessionContext';

export type ScanSource = 'camera' | 'manual';

export type AccessStats = {
  sold: number;
  used: number;
  pending: number;
};

type ScannerContextValue = {
  /** Eventos asignados al personal (CK-02) */
  events: AssignedEvent[];
  /** Evento que se está revisando en la puerta */
  activeEvent: AssignedEvent | null;
  selectEvent: (eventId: string) => void;
  /** Hay conexión a internet (CK-07) */
  online: boolean;
  /** Valida un código y devuelve el resultado (CK-03 a CK-05) */
  validate: (raw: string, source: ScanSource) => Promise<ScanRecord>;
  /** Escaneos del evento, del más reciente al más antiguo */
  historyFor: (eventId: string) => ScanRecord[];
  /** Vendidos, ingresados y pendientes de ingreso (CK-06) */
  statsFor: (eventId: string) => AccessStats;
};

const ScannerContext = createContext<ScannerContextValue | null>(null);

/** El control de acceso solo se habilita el día del evento. */
export const isScannable = (event: AssignedEvent) => isToday(event.startsAt);

export function ScannerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const netInfo = useNetInfo();
  // Mientras no se sabe (null), se considera en línea.
  const online = netInfo.isConnected !== false;

  const [events, setEvents] = useState<AssignedEvent[]>(SAMPLE_EVENTS);
  const [activeEventId, setActiveEventId] = useState<string | null>(
    () => SAMPLE_EVENTS.find(isScannable)?.id ?? null,
  );
  const [history, setHistory] = useState<ScanRecord[]>(SAMPLE_HISTORY);

  const activeEvent = useMemo(
    () => events.find(event => event.id === activeEventId) ?? null,
    [events, activeEventId],
  );

  const validate = useCallback(
    async (raw: string, source: ScanSource): Promise<ScanRecord> => {
      if (!activeEvent) {
        throw new Error('Elige un evento antes de escanear.');
      }
      // El QR se usa tal cual; el código manual se limpia y va en mayúsculas.
      const code = source === 'manual' ? normalizeCode(raw) : raw.trim();
      const staffName = user?.name ?? 'Personal de acceso';
      const offline: ScanRecord = {
        id: `offline-${Date.now()}`,
        code,
        eventId: activeEvent.id,
        outcome: 'offline',
        scannedAt: Date.now(),
        staffName,
      };

      // Sin conexión no se confirma ningún acceso (CK-07).
      if (!online) {
        return offline;
      }
      let record: ScanRecord;
      try {
        record = await validateTicket({
          eventId: activeEvent.id,
          code,
          staffName,
        });
      } catch {
        return offline;
      }

      setHistory(current => [record, ...current]);
      if (record.outcome === 'valid') {
        // El conteo se actualiza tras cada validación (CK-06).
        setEvents(current =>
          current.map(event =>
            event.id === record.eventId
              ? { ...event, used: Math.min(event.sold, event.used + 1) }
              : event,
          ),
        );
      }
      return record;
    },
    [activeEvent, online, user],
  );

  const historyFor = useCallback(
    (eventId: string) => history.filter(record => record.eventId === eventId),
    [history],
  );

  const statsFor = useCallback(
    (eventId: string): AccessStats => {
      const event = events.find(item => item.id === eventId);
      const sold = event?.sold ?? 0;
      const used = event?.used ?? 0;
      return { sold, used, pending: Math.max(0, sold - used) };
    },
    [events],
  );

  const value = useMemo(
    () => ({
      events,
      activeEvent,
      selectEvent: setActiveEventId,
      online,
      validate,
      historyFor,
      statsFor,
    }),
    [events, activeEvent, online, validate, historyFor, statsFor],
  );

  return (
    <ScannerContext.Provider value={value}>{children}</ScannerContext.Provider>
  );
}

export function useScanner() {
  const context = useContext(ScannerContext);
  if (!context) {
    throw new Error('useScanner debe usarse dentro de ScannerProvider');
  }
  return context;
}
