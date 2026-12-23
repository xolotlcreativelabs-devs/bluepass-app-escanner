import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useNetInfo } from '@react-native-community/netinfo';

import { SAMPLE_EVENTS, SAMPLE_HISTORY } from '../data/sampleData';
import type { AssignedEvent, ScanRecord } from '../data/types';
import { normalizeCode, validateTicket } from '../services/accessService';
import { errorMessage } from '../services/apiClient';
import { authMode, getIdToken } from '../services/authService';
import {
  fetchAccessCounts,
  fetchAssignedEvents,
  fetchScanHistory,
  fetchTicketTypeNames,
  validateQr,
  type AccessCounts,
} from '../services/staffApi';
import { isToday } from '../utils/format';
import { useSession } from './SessionContext';

export type ScanSource = 'camera' | 'manual';
export type LoadStatus = 'loading' | 'ready' | 'error';

/** Estado del historial del servidor de un evento. */
export type HistoryInfo = {
  status: LoadStatus | 'idle';
  error?: string;
  /** Hay más escaneos anteriores en el servidor */
  hasMore: boolean;
  loadingMore: boolean;
};

type RemoteHistory = {
  records: ScanRecord[];
  nextCursor: string | null;
  status: LoadStatus;
  error?: string;
  loadingMore: boolean;
};

export type AccessStats = {
  sold: number | null;
  used: number | null;
  pending: number | null;
};

type ScannerContextValue = {
  /** true con el backend real; false con datos de ejemplo */
  remote: boolean;
  /** Eventos asignados al personal (CK-02) */
  events: AssignedEvent[];
  eventsStatus: LoadStatus;
  eventsError?: string;
  reloadEvents: () => Promise<void>;
  /** Evento que se está revisando en la puerta */
  activeEvent: AssignedEvent | null;
  selectEvent: (eventId: string) => void;
  /** Hay conexión a internet (CK-07) */
  online: boolean;
  /** Valida un código y devuelve el resultado (CK-03 a CK-05) */
  validate: (raw: string, source: ScanSource) => Promise<ScanRecord>;
  /**
   * Escaneos del evento, del más reciente al más antiguo. Con el backend son
   * los de todo el personal; con datos de ejemplo, los de este teléfono.
   */
  historyFor: (eventId: string) => ScanRecord[];
  historyInfo: (eventId: string) => HistoryInfo;
  /** Pide al servidor la primera página del historial */
  loadHistory: (eventId: string) => Promise<void>;
  /** Pide la siguiente página ("Cargar accesos anteriores") */
  loadMoreHistory: (eventId: string) => Promise<void>;
  /** Vendidos, ingresados y pendientes de ingreso (CK-06) */
  statsFor: (eventId: string) => AccessStats;
  /** Vuelve a pedir el conteo al servidor */
  refreshCounts: (eventId: string) => Promise<void>;
};

const ScannerContext = createContext<ScannerContextValue | null>(null);

const remote = authMode === 'firebase';

/** El escáner se habilita el día del evento (o mientras sigue en curso). */
export const isScannable = (event: AssignedEvent) => {
  const now = Date.now();
  if (event.endsAt !== undefined && now >= event.startsAt) {
    return now < event.endsAt;
  }
  return isToday(event.startsAt);
};

/** "3f9c…b21a": el texto del QR es largo; se muestra abreviado. */
const shortCode = (value: string) =>
  value.length > 16 ? `${value.slice(0, 6)}…${value.slice(-4)}` : value;

const chooseActive = (list: AssignedEvent[], current: string | null) =>
  list.some(event => event.id === current)
    ? current
    : (list.find(isScannable)?.id ?? null);

export function ScannerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const netInfo = useNetInfo();
  // Mientras no se sabe (null), se considera en línea.
  const online = netInfo.isConnected !== false;

  const [events, setEvents] = useState<AssignedEvent[]>(
    remote ? [] : SAMPLE_EVENTS,
  );
  const [eventsStatus, setEventsStatus] = useState<LoadStatus>(
    remote ? 'loading' : 'ready',
  );
  const [eventsError, setEventsError] = useState<string>();
  const [activeEventId, setActiveEventId] = useState<string | null>(() =>
    remote ? null : chooseActive(SAMPLE_EVENTS, null),
  );
  const [history, setHistory] = useState<ScanRecord[]>(
    remote ? [] : SAMPLE_HISTORY,
  );
  const [remoteHistory, setRemoteHistory] = useState<
    Record<string, RemoteHistory>
  >({});
  const remoteHistoryRef = useRef(remoteHistory);
  remoteHistoryRef.current = remoteHistory;
  /** Nombres de los tipos de boleto por evento */
  const typeNames = useRef<Record<string, Record<string, string>>>({});

  const applyCounts = useCallback(
    (eventId: string, counts: AccessCounts) =>
      setEvents(current =>
        current.map(event =>
          event.id === eventId
            ? { ...event, sold: counts.sold, used: counts.used }
            : event,
        ),
      ),
    [],
  );

  const refreshCounts = useCallback(
    async (eventId: string) => {
      if (!remote) {
        return;
      }
      const token = await getIdToken();
      if (!token) {
        return;
      }
      try {
        applyCounts(eventId, await fetchAccessCounts(token, eventId));
      } catch {
        // Se conserva el último conteo; se vuelve a intentar al regresar.
      }
    },
    [applyCounts],
  );

  const reloadEvents = useCallback(async () => {
    if (!remote) {
      return;
    }
    setEventsStatus('loading');
    setEventsError(undefined);
    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.');
      }
      const list = await fetchAssignedEvents(token);
      setEvents(list);
      setActiveEventId(current => chooseActive(list, current));
      setEventsStatus('ready');
    } catch (error) {
      setEventsError(
        error instanceof Error && !('kind' in error)
          ? error.message
          : errorMessage(error),
      );
      setEventsStatus('error');
    }
  }, []);

  // Con cuentas reales, los eventos se cargan al iniciar sesión y se
  // borran al cerrarla.
  useEffect(() => {
    if (!remote) {
      return;
    }
    if (user) {
      reloadEvents();
    } else {
      setEvents([]);
      setHistory([]);
      setRemoteHistory({});
      setActiveEventId(null);
      typeNames.current = {};
    }
  }, [user, reloadEvents]);

  // Al elegir el evento se piden su conteo y los nombres de sus tipos de
  // boleto, para que el primer escaneo no tenga que esperarlos.
  useEffect(() => {
    if (!activeEventId) {
      return;
    }
    refreshCounts(activeEventId);
    if (remote && !typeNames.current[activeEventId]) {
      fetchTicketTypeNames(activeEventId)
        .then(names => {
          typeNames.current[activeEventId] = names;
        })
        .catch(() => {
          // Se vuelve a intentar en el primer escaneo.
        });
    }
  }, [activeEventId, refreshCounts]);

  const patchHistory = useCallback(
    (eventId: string, patch: Partial<RemoteHistory>) =>
      setRemoteHistory(current => {
        const previous: RemoteHistory = current[eventId] ?? {
          records: [],
          nextCursor: null,
          status: 'loading',
          loadingMore: false,
        };
        return { ...current, [eventId]: { ...previous, ...patch } };
      }),
    [],
  );

  const loadHistory = useCallback(
    async (eventId: string) => {
      if (!remote) {
        return;
      }
      // Si ya hay escaneos se conservan a la vista mientras se actualizan.
      const loaded = remoteHistoryRef.current[eventId]?.status === 'ready';
      if (!loaded) {
        patchHistory(eventId, { status: 'loading', error: undefined });
      }
      try {
        const token = await getIdToken();
        if (!token) {
          throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.');
        }
        const page = await fetchScanHistory(token, eventId);
        patchHistory(eventId, {
          records: page.records,
          nextCursor: page.nextCursor,
          status: 'ready',
          error: undefined,
        });
      } catch (error) {
        const message = errorMessage(error);
        patchHistory(
          eventId,
          loaded ? { error: message } : { status: 'error', error: message },
        );
      }
    },
    [patchHistory],
  );

  const loadMoreHistory = useCallback(
    async (eventId: string) => {
      const current = remoteHistoryRef.current[eventId];
      if (!remote || !current?.nextCursor || current.loadingMore) {
        return;
      }
      patchHistory(eventId, { loadingMore: true, error: undefined });
      try {
        const token = await getIdToken();
        if (!token) {
          throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.');
        }
        const page = await fetchScanHistory(token, eventId, current.nextCursor);
        setRemoteHistory(state => {
          const previous: RemoteHistory | undefined = state[eventId];
          const seen = new Set(previous?.records.map(record => record.id));
          return {
            ...state,
            [eventId]: {
              ...previous,
              records: [
                ...(previous?.records ?? []),
                ...page.records.filter(record => !seen.has(record.id)),
              ],
              nextCursor: page.nextCursor,
              status: 'ready',
              loadingMore: false,
            },
          };
        });
      } catch (error) {
        patchHistory(eventId, {
          loadingMore: false,
          error: errorMessage(error),
        });
      }
    },
    [patchHistory],
  );

  const activeEvent = useMemo(
    () => events.find(event => event.id === activeEventId) ?? null,
    [events, activeEventId],
  );

  const ticketTypeName = useCallback(
    async (eventId: string, typeId?: string) => {
      if (!typeId) {
        return undefined;
      }
      if (!typeNames.current[eventId]) {
        try {
          typeNames.current[eventId] = await fetchTicketTypeNames(eventId);
        } catch {
          return undefined;
        }
      }
      return typeNames.current[eventId][typeId];
    },
    [],
  );

  const validate = useCallback(
    async (raw: string, source: ScanSource): Promise<ScanRecord> => {
      if (!activeEvent) {
        throw new Error('Elige un evento antes de escanear.');
      }
      const eventId = activeEvent.id;
      const staffName = user?.name ?? 'Personal de acceso';
      // El texto del QR se envía tal cual. Escrito a mano: con el backend es
      // el mismo texto del QR (en minúsculas); con datos de ejemplo, el ID.
      const value =
        source === 'camera'
          ? raw.trim()
          : remote
            ? raw.trim().toLowerCase()
            : normalizeCode(raw);
      const base = {
        id: `scan-${Date.now()}`,
        eventId,
        scannedAt: Date.now(),
        staffName,
        scannedValue: value,
      };
      const offline: ScanRecord = {
        ...base,
        code: shortCode(value),
        outcome: 'offline',
      };

      // Sin conexión no se confirma ningún acceso (CK-07).
      if (!online) {
        return offline;
      }

      let record: ScanRecord;
      if (remote) {
        const token = await getIdToken();
        if (!token) {
          return {
            ...offline,
            outcome: 'denied',
            detail: 'Tu sesión expiró. Cierra sesión y vuelve a entrar.',
          };
        }
        const result = await validateQr(token, eventId, value);
        if (result.outcome === 'offline') {
          return offline;
        }
        record = {
          ...base,
          code: result.ticketId ?? shortCode(value),
          outcome: result.outcome,
          detail: result.detail,
          ticketType: await ticketTypeName(eventId, result.ticketTypeId),
        };
        if (result.counts) {
          applyCounts(eventId, result.counts);
        }
      } else {
        try {
          record = await validateTicket({ eventId, code: value, staffName });
        } catch {
          return offline;
        }
        if (record.outcome === 'valid') {
          setEvents(current =>
            current.map(event =>
              event.id === eventId && event.used !== null
                ? {
                    ...event,
                    used: Math.min(event.sold ?? Infinity, event.used + 1),
                  }
                : event,
            ),
          );
        }
      }

      if (remote) {
        // Se agrega al historial a la vista; al volver a Historial se
        // actualiza con el del servidor.
        setRemoteHistory(current =>
          current[eventId]
            ? {
                ...current,
                [eventId]: {
                  ...current[eventId],
                  records: [record, ...current[eventId].records],
                },
              }
            : current,
        );
      } else {
        setHistory(current => [record, ...current]);
      }
      return record;
    },
    [activeEvent, online, user, applyCounts, ticketTypeName],
  );

  const historyFor = useCallback(
    (eventId: string) =>
      remote
        ? (remoteHistory[eventId]?.records ?? [])
        : history.filter(record => record.eventId === eventId),
    [history, remoteHistory],
  );

  const historyInfo = useCallback(
    (eventId: string): HistoryInfo => {
      if (!remote) {
        return { status: 'ready', hasMore: false, loadingMore: false };
      }
      const state = remoteHistory[eventId];
      return state
        ? {
            status: state.status,
            error: state.error,
            hasMore: state.nextCursor !== null,
            loadingMore: state.loadingMore,
          }
        : { status: 'idle', hasMore: false, loadingMore: false };
    },
    [remoteHistory],
  );

  const statsFor = useCallback(
    (eventId: string): AccessStats => {
      const event = events.find(item => item.id === eventId);
      const sold = event?.sold ?? null;
      const used = event?.used ?? null;
      return {
        sold,
        used,
        pending:
          sold !== null && used !== null ? Math.max(0, sold - used) : null,
      };
    },
    [events],
  );

  const value = useMemo(
    () => ({
      remote,
      events,
      eventsStatus,
      eventsError,
      reloadEvents,
      activeEvent,
      selectEvent: setActiveEventId,
      online,
      validate,
      historyFor,
      historyInfo,
      loadHistory,
      loadMoreHistory,
      statsFor,
      refreshCounts,
    }),
    [
      events,
      eventsStatus,
      eventsError,
      reloadEvents,
      activeEvent,
      online,
      validate,
      historyFor,
      historyInfo,
      loadHistory,
      loadMoreHistory,
      statsFor,
      refreshCounts,
    ],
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
