import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Calendar, ChevronRight, MapPin } from 'lucide-react-native';

import type { AssignedEvent } from '../../data/types';
import { colors, fonts, radius, shadows, spacing } from '../../theme';
import { formatEventDate } from '../../utils/format';
import EventImage from '../EventImage';

type Props = {
  event: AssignedEvent;
  /** Insignia sobre la imagen: "Asignación programada", "Próximamente" */
  badge: string;
  /** Texto gris de abajo: "Acreditación confirmada" */
  footer: string;
  onPress: () => void;
};

/** Tarjeta de un evento asignado que todavía no se puede escanear. */
export default function UpcomingEventCard({
  event,
  badge,
  footer,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${event.name}. ${badge}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <EventImage imageUrl={event.imageUrl} style={styles.image}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      </EventImage>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {event.name}
        </Text>
        <View style={styles.row}>
          <Calendar size={18} color={colors.textMuted} strokeWidth={2} />
          <Text style={styles.date}>{formatEventDate(event.startsAt)}</Text>
        </View>
        <View style={styles.row}>
          <MapPin size={18} color={colors.textMuted} strokeWidth={2} />
          <Text style={styles.venue} numberOfLines={1}>
            {event.venue}
          </Text>
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>{footer}</Text>
          <ChevronRight size={20} color={colors.textMuted} strokeWidth={2} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadows.card,
  },
  pressed: {
    opacity: 0.9,
  },
  image: {
    height: 112,
    alignItems: 'flex-end',
    padding: spacing.md,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.floatingBadge,
  },
  badgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primaryDark,
  },
  body: {
    gap: spacing.sm,
    padding: spacing.lg,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
    marginBottom: spacing.xxs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  date: {
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textPrimary,
  },
  venue: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textMuted,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  footerText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.4,
    color: colors.textSecondary,
  },
});
