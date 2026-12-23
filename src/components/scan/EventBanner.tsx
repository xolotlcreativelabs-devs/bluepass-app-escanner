import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Radio, WifiOff } from 'lucide-react-native';

import type { AssignedEvent } from '../../data/types';
import { colors, fonts, radius, spacing } from '../../theme';

type Props = {
  event: AssignedEvent;
  online: boolean;
};

/** Franja cian del escáner: puerta, evento y estado de la conexión. */
export default function EventBanner({ event, online }: Props) {
  return (
    <View style={styles.banner}>
      <View
        style={[
          styles.dot,
          { backgroundColor: online ? colors.success : colors.error },
        ]}
      />
      <View style={styles.texts}>
        <Text style={styles.overline} numberOfLines={1}>
          {event.gate
            ? `CONTROL DE ${event.gate.toUpperCase()}`
            : 'CONTROL DE ACCESO'}
        </Text>
        <Text style={styles.name} numberOfLines={1}>
          {event.name}
        </Text>
      </View>
      <View
        style={[styles.pill, !online && styles.pillOffline]}
        accessibilityLabel={online ? 'En línea' : 'Sin conexión'}
      >
        {online ? (
          <Radio size={16} color={colors.textOnPrimary} strokeWidth={2} />
        ) : (
          <WifiOff size={16} color={colors.textOnPrimary} strokeWidth={2} />
        )}
        <Text style={styles.pillText}>
          {online ? 'Online' : 'Sin conexión'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.accent,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  texts: {
    flex: 1,
  },
  overline: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    color: colors.textOnPrimary,
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textOnPrimary,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  pillOffline: {
    backgroundColor: colors.error,
  },
  pillText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textOnPrimary,
  },
});
