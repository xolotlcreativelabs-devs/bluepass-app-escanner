import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { IdCard } from 'lucide-react-native';

import ActionButton from '../components/ActionButton';
import AppHeader from '../components/AppHeader';
import ActiveEventCard from '../components/events/ActiveEventCard';
import UpcomingEventCard from '../components/events/UpcomingEventCard';
import type { AssignedEvent } from '../data/types';
import type { TabScreenProps } from '../navigation/types';
import { isScannable, useScanner } from '../state/ScannerContext';
import { useSession } from '../state/SessionContext';
import { colors, fonts, radius, shadows, spacing, typography } from '../theme';

type Props = TabScreenProps<'Inicio'>;

const APP_VERSION = '1.0.0';
const DAY = 24 * 60 * 60 * 1000;

/** Eventos de las próximas dos semanas ya tienen la acreditación lista. */
function upcomingLabels(event: AssignedEvent) {
  const soon = event.startsAt - Date.now() <= 14 * DAY;
  return soon
    ? { badge: 'Asignación programada', footer: 'Acreditación confirmada' }
    : { badge: 'Próximamente', footer: 'Asignación de acceso' };
}

/** 05 Inicio: turno del personal y eventos asignados (CK-02). */
export default function HomeScreen({ navigation }: Props) {
  const { user, signOut } = useSession();
  const {
    events,
    eventsStatus,
    eventsError,
    reloadEvents,
    refreshCounts,
    activeEvent,
    selectEvent,
    online,
  } = useScanner();
  const [refreshing, setRefreshing] = useState(false);

  const sorted = [...events].sort((a, b) => a.startsAt - b.startsAt);
  const statusLabel = activeEvent?.gate
    ? `Personal autorizado • ${activeEvent.gate}`
    : 'Personal autorizado';

  const refresh = async () => {
    setRefreshing(true);
    await reloadEvents();
    if (activeEvent) {
      await refreshCounts(activeEvent.id);
    }
    setRefreshing(false);
  };

  const scan = (event: AssignedEvent) => {
    selectEvent(event.id);
    navigation.navigate('Escanear');
  };

  const showUpcoming = (event: AssignedEvent) =>
    Alert.alert(
      event.name,
      event.gate
        ? `Tu acceso será en ${event.gate}. El escáner se habilita el día del evento.`
        : 'El escáner se habilita el día del evento.',
    );

  const openAccount = () =>
    Alert.alert(user?.name ?? 'Mi cuenta', user?.email, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: signOut },
    ]);

  return (
    <View style={styles.screen}>
      <AppHeader title="Inicio" />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            colors={[colors.primary]}
          />
        }
      >
        <View style={styles.shift}>
          <View style={styles.shiftTop}>
            <View style={styles.shiftTexts}>
              <Text style={styles.overline}>TURNO EN CURSO</Text>
              <Text style={styles.greeting} numberOfLines={1}>
                Hola, {user?.name}
              </Text>
            </View>
            <Pressable
              onPress={openAccount}
              accessibilityRole="button"
              accessibilityLabel="Mi cuenta y cerrar sesión"
              hitSlop={6}
              style={styles.account}
            >
              <IdCard size={26} color={colors.primary} strokeWidth={2} />
            </Pressable>
          </View>

          <View style={styles.status}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText} numberOfLines={1}>
              {statusLabel}
            </Text>
            <Text style={[styles.online, !online && styles.offline]}>
              {online ? 'Online' : 'Sin conexión'}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Eventos asignados</Text>
          <Text style={styles.sectionHint}>
            {events.length === 1
              ? '1 disponible'
              : `${events.length} disponibles`}
          </Text>
        </View>

        {eventsStatus === 'loading' && !refreshing && events.length === 0 ? (
          <View style={styles.state}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.stateText}>Cargando tus eventos…</Text>
          </View>
        ) : eventsStatus === 'error' && events.length === 0 ? (
          <View style={styles.state}>
            <Text style={styles.stateText}>
              {eventsError ?? 'No pudimos cargar tus eventos.'}
            </Text>
            <ActionButton
              label="Reintentar"
              variant="accent"
              onPress={reloadEvents}
              style={styles.stateButton}
            />
          </View>
        ) : sorted.length === 0 ? (
          <Text style={styles.empty}>
            Todavía no tienes eventos asignados. Cuando el administrador te
            asigne uno, aparecerá aquí.
          </Text>
        ) : (
          sorted.map(event => {
            if (isScannable(event)) {
              return (
                <ActiveEventCard
                  key={event.id}
                  event={event}
                  onScan={() => scan(event)}
                />
              );
            }
            const labels = upcomingLabels(event);
            return (
              <UpcomingEventCard
                key={event.id}
                event={event}
                badge={labels.badge}
                footer={labels.footer}
                onPress={() => showUpcoming(event)}
              />
            );
          })
        )}

        <Text style={styles.version}>
          BluePass Access Ops • Versión {APP_VERSION}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: spacing.lg,
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  shift: {
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  shiftTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  shiftTexts: {
    flex: 1,
    gap: spacing.xxs,
  },
  overline: {
    ...typography.overline,
    fontSize: 12,
    letterSpacing: 0.8,
    color: colors.textMuted,
  },
  greeting: {
    fontFamily: fonts.semiBold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  account: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.divider,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceTint,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.statusDot,
  },
  statusText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  online: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  offline: {
    color: colors.error,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
  },
  sectionHint: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.xxl,
  },
  state: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  stateText: {
    ...typography.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    textAlign: 'center',
  },
  stateButton: {
    alignSelf: 'stretch',
  },
  version: {
    ...typography.label,
    letterSpacing: 0.6,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
