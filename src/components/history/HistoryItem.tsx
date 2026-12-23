import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Clock, Ticket } from 'lucide-react-native';

import type { ScanRecord } from '../../data/types';
import { colors, fonts, radius, shadows, spacing } from '../../theme';
import { formatTime } from '../../utils/format';
import { OUTCOME, outcomeDetail } from '../../utils/outcomes';

/** Nombre que se muestra cuando no hay titular o el boleto se rechazó. */
function displayName(record: ScanRecord) {
  switch (record.outcome) {
    case 'used':
      return 'Boleto duplicado';
    case 'not_found':
      return 'Código ajeno';
    case 'wrong_event':
      return record.holder ?? 'Otro evento';
    case 'valid':
      return record.holder ?? 'Boleto válido';
    default:
      return record.holder ?? 'Boleto';
  }
}

/** Renglón del historial: ID, titular, estado, detalle y hora. */
export default function HistoryItem({ record }: { record: ScanRecord }) {
  const style = OUTCOME[record.outcome];
  const rejected = !style.allowed;
  const DetailIcon = style.icon;
  const detail = rejected ? outcomeDetail(record) : record.ticketType;

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`${record.code}, ${displayName(record)}, ${
        style.badge
      }, ${formatTime(record.scannedAt)}`}
    >
      <View style={styles.top}>
        <Text
          style={[styles.code, rejected && { color: style.color }]}
          numberOfLines={1}
        >
          {record.code ? `#${record.code}` : 'Sin boleto'}
        </Text>
        <Text style={styles.separator}>•</Text>
        <Text style={styles.name} numberOfLines={1}>
          {displayName(record)}
        </Text>
        <View style={[styles.badge, { backgroundColor: style.background }]}>
          <Text style={[styles.badgeText, { color: style.color }]}>
            {style.badge}
          </Text>
        </View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.detail}>
          {rejected ? (
            <DetailIcon size={18} color={style.color} strokeWidth={2} />
          ) : (
            <Ticket size={18} color={colors.primary} strokeWidth={2} />
          )}
          <Text
            style={[styles.detailText, rejected && { color: style.color }]}
            numberOfLines={1}
          >
            {detail ?? 'Ingreso registrado'}
          </Text>
        </View>
        <View style={styles.time}>
          <Clock size={16} color={colors.textMuted} strokeWidth={2} />
          <Text style={styles.timeText}>{formatTime(record.scannedAt)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  code: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.4,
    color: colors.primaryDark,
  },
  separator: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  name: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.xs,
  },
  badgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  detail: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  detailText: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  time: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  timeText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
});
