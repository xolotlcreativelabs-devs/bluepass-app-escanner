import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ChevronDown,
  History,
  RefreshCw,
  ScanQrCode,
} from 'lucide-react-native';

import ActionButton from '../components/ActionButton';
import AppHeader from '../components/AppHeader';
import HistoryItem from '../components/history/HistoryItem';
import type { TabScreenProps } from '../navigation/types';
import { useScanner } from '../state/ScannerContext';
import { colors, fonts, radius, shadows, spacing, typography } from '../theme';
import { formatCount } from '../utils/format';

type Props = TabScreenProps<'Historial'>;

/** Renglones que se muestran por cada "Cargar accesos anteriores". */
const PAGE = 5;

/** 08 Historial de accesos y conteo del evento activo (CK-06). */
export default function HistoryScreen({ navigation }: Props) {
  const { activeEvent, historyFor, statsFor } = useScanner();
  const [visible, setVisible] = useState(PAGE);

  if (!activeEvent) {
    return (
      <View style={styles.screen}>
        <AppHeader title="Historial de accesos" />
        <Text style={styles.empty}>
          Elige un evento en Inicio para ver su historial de accesos.
        </Text>
      </View>
    );
  }

  const history = historyFor(activeEvent.id);
  const stats = statsFor(activeEvent.id);
  const progress = stats.sold > 0 ? stats.used / stats.sold : 0;
  const shown = history.slice(0, visible);

  return (
    <View style={styles.screen}>
      <AppHeader title="Historial de accesos" />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summary}>
          <View style={styles.summaryTop}>
            <View style={styles.activeDot} />
            <Text style={styles.overline}>EVENTO ACTIVO</Text>
            <View style={styles.live}>
              <RefreshCw size={16} color={colors.textMuted} strokeWidth={2} />
              <Text style={styles.liveText}>En vivo</Text>
            </View>
          </View>
          <Text style={styles.eventName} numberOfLines={2}>
            {activeEvent.name}
          </Text>
          <View style={styles.countRow}>
            <Text style={styles.count}>{formatCount(stats.used)}</Text>
            <Text style={styles.countLabel}>accesos registrados</Text>
          </View>
          <View
            style={styles.track}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={`${Math.round(progress * 100)} por ciento de ingreso`}
          >
            <View style={[styles.fill, { width: `${progress * 100}%` }]} />
          </View>
          <View style={styles.stats}>
            <Stat label="Vendidos" value={stats.sold} />
            <Stat label="Ingresaron" value={stats.used} />
            <Stat label="Pendientes" value={stats.pending} />
          </View>
        </View>

        <ActionButton
          label="Regresar al escáner"
          icon={ScanQrCode}
          onPress={() => navigation.navigate('Escanear')}
        />

        <View style={styles.listHeader}>
          <History size={20} color={colors.primary} strokeWidth={2.25} />
          <Text style={styles.listTitle}>Últimos boletos escaneados</Text>
          <View style={styles.gate}>
            <Text style={styles.gateText} numberOfLines={1}>
              {activeEvent.gate}
            </Text>
          </View>
        </View>

        {shown.length === 0 ? (
          <Text style={styles.emptyList}>
            Aún no hay boletos escaneados en este evento.
          </Text>
        ) : (
          shown.map(record => <HistoryItem key={record.id} record={record} />)
        )}

        {history.length > visible ? (
          <Pressable
            onPress={() => setVisible(current => current + PAGE)}
            accessibilityRole="button"
            hitSlop={8}
            style={styles.more}
          >
            <ChevronDown size={20} color={colors.link} strokeWidth={2} />
            <Text style={styles.moreText}>Cargar accesos anteriores</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{formatCount(value)}</Text>
      <Text style={styles.statLabel}>{label}</Text>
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
  empty: {
    ...typography.body,
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    padding: spacing.xxxl,
  },
  summary: {
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  activeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  overline: {
    ...typography.overline,
    fontSize: 12,
    letterSpacing: 0.8,
    color: colors.textMuted,
    flex: 1,
  },
  live: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  liveText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  eventName: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
    color: colors.primaryDark,
    marginTop: spacing.xs,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  count: {
    fontFamily: fonts.bold,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.8,
    color: colors.textPrimary,
  },
  countLabel: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textMuted,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.divider,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  stats: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xxs,
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  statLabel: {
    ...typography.meta,
    color: colors.textMuted,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  listTitle: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  gate: {
    maxWidth: 140,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.xs,
    backgroundColor: colors.divider,
  },
  gateText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  emptyList: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  moreText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.link,
  },
});
