import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Clock, MapPin, ScanQrCode } from 'lucide-react-native';

import type { AssignedEvent } from '../../data/types';
import { colors, fonts, radius, shadows, spacing } from '../../theme';
import { formatEventDate } from '../../utils/format';
import ActionButton from '../ActionButton';
import EventImage from '../EventImage';
import ImageShade from '../ImageShade';

type Props = {
  event: AssignedEvent;
  onScan: () => void;
};

/** Tarjeta del evento de hoy, con el botón "Escanear boletos". */
export default function ActiveEventCard({ event, onScan }: Props) {
  return (
    <View style={styles.card}>
      <EventImage imageUrl={event.imageUrl} style={styles.image}>
        <ImageShade bottomOpacity={0.95} middleOpacity={0.45} />
        <View style={styles.badge}>
          <View style={styles.badgeDot} />
          <Text style={styles.badgeText}>Activo hoy</Text>
        </View>
        <View style={styles.imageTexts}>
          <Text style={styles.overline}>CONTROL DE ACCESO HABILITADO</Text>
          <Text style={styles.title} numberOfLines={2}>
            {event.name}
          </Text>
        </View>
      </EventImage>

      <View style={styles.body}>
        <View style={styles.row}>
          <Clock size={20} color={colors.primary} strokeWidth={2} />
          <Text style={styles.date}>{formatEventDate(event.startsAt)}</Text>
        </View>
        <View style={styles.row}>
          <MapPin size={20} color={colors.primary} strokeWidth={2} />
          <Text style={styles.venue} numberOfLines={1}>
            {event.venue}
          </Text>
        </View>
        <ActionButton
          label="Escanear boletos"
          icon={ScanQrCode}
          onPress={onScan}
          style={styles.button}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadows.card,
  },
  image: {
    height: 176,
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.full,
    backgroundColor: colors.floatingBadge,
  },
  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.statusDot,
  },
  badgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primary,
  },
  imageTexts: {
    gap: spacing.xxs,
  },
  overline: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    color: colors.accent,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
    color: colors.textOnPrimary,
  },
  body: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  date: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  venue: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textMuted,
    flex: 1,
  },
  button: {
    marginTop: spacing.xs,
  },
});
