import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  BadgeCheck,
  CircleAlert,
  RefreshCw,
  ScanQrCode,
} from 'lucide-react-native';

import ActionButton from '../components/ActionButton';
import AppHeader from '../components/AppHeader';
import type { RootStackParamList } from '../navigation/types';
import { useScanner } from '../state/ScannerContext';
import { colors, fonts, radius, shadows, spacing, typography } from '../theme';
import { vibrateFor } from '../utils/feedback';
import { formatTime, formatTimeWithSeconds } from '../utils/format';
import { OUTCOME, outcomeDetail } from '../utils/outcomes';

type Props = NativeStackScreenProps<RootStackParamList, 'ResultadoValidacion'>;

/**
 * 06 Resultado de validación (CK-04 y CK-05). Además del diseño de
 * "Acceso autorizado", muestra los rechazos: ya utilizado, cancelado,
 * no encontrado, evento incorrecto y sin respuesta del servidor.
 */
export default function ResultScreen({ navigation, route }: Props) {
  const { record } = route.params;
  const { events, validate } = useScanner();
  const [retrying, setRetrying] = useState(false);

  const style = OUTCOME[record.outcome];
  const Icon = style.icon;
  const event = events.find(item => item.id === record.eventId);
  const detail = outcomeDetail(record);
  // Con el backend no llega el nombre del titular, solo el tipo y el ID.
  const hasTicket = Boolean(record.holder || record.ticketType);
  const message =
    record.outcome === 'denied' && record.detail
      ? record.detail
      : style.message;

  const scanNext = () => navigation.navigate('Tabs', { screen: 'Escanear' });

  // Sin respuesta del servidor: se puede volver a intentar con el mismo código.
  const retry = async () => {
    setRetrying(true);
    try {
      const next = await validate(record.scannedValue ?? record.code, 'camera');
      vibrateFor(next.outcome);
      navigation.setParams({ record: next });
    } finally {
      setRetrying(false);
    }
  };

  return (
    <View style={styles.screen}>
      <AppHeader title="Resultado de validación" onBack={scanNext} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.meta}>
          <View style={styles.metaDot} />
          <Text style={styles.metaText} numberOfLines={1}>
            {(event?.gate ?? 'Control de acceso').toUpperCase()} •{' '}
            {record.staffName.toUpperCase()}
          </Text>
          <Text style={styles.metaTime}>
            {formatTimeWithSeconds(record.scannedAt)}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.glow, { backgroundColor: style.background }]} />
          <View
            style={[styles.iconOuter, { backgroundColor: style.background }]}
            accessible={false}
          >
            <View style={[styles.iconInner, { backgroundColor: style.color }]}>
              <Icon size={34} color={colors.textOnPrimary} strokeWidth={3} />
            </View>
          </View>
          <Text
            style={[styles.title, { color: style.color }]}
            accessibilityRole="header"
            accessibilityLiveRegion="assertive"
          >
            {style.title}
          </Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.details}>
            <Field label="EVENTO" value={event?.name ?? 'Evento'} />
            {record.outcome === 'wrong_event' && record.otherEventName ? (
              <Field
                label="EL BOLETO ES DE"
                value={record.otherEventName}
                color={colors.warning}
              />
            ) : null}
            {hasTicket ? (
              <>
                <Field
                  label="TIPO DE BOLETO"
                  value={record.ticketType ?? 'General'}
                  color={colors.primary}
                />
                {record.holder ? (
                  <View style={[styles.field, styles.split]}>
                    <View style={styles.splitMain}>
                      <Text style={styles.label}>TITULAR</Text>
                      <Text style={styles.value}>{record.holder}</Text>
                    </View>
                    <View style={styles.splitSide}>
                      <Text style={styles.label}>ID ENTRADA</Text>
                      <Text style={styles.code} selectable>
                        #{record.code}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Field label="ID ENTRADA" value={`#${record.code}`} mono />
                )}
              </>
            ) : (
              <Field label="CÓDIGO LEÍDO" value={record.code} mono />
            )}
            {record.outcome === 'used' && record.firstUsedAt ? (
              <Field
                label="PRIMER INGRESO"
                value={`${formatTime(record.firstUsedAt)}${
                  record.firstUsedBy ? ` • ${record.firstUsedBy}` : ''
                }`}
                color={colors.error}
              />
            ) : null}
          </View>

          <View style={styles.footer}>
            {style.allowed ? (
              <BadgeCheck size={18} color={colors.success} strokeWidth={2} />
            ) : (
              <CircleAlert size={18} color={style.color} strokeWidth={2} />
            )}
            <Text style={styles.footerText}>
              {style.allowed
                ? `Ingreso registrado por ${record.staffName}`
                : detail}
            </Text>
          </View>
        </View>

        {record.outcome === 'offline' ? (
          <ActionButton
            label="Reintentar validación"
            icon={RefreshCw}
            variant="accent"
            loading={retrying}
            onPress={retry}
          />
        ) : null}

        <ActionButton
          label="Escanear siguiente boleto"
          icon={ScanQrCode}
          onPress={scanNext}
          disabled={retrying}
        />
        <View style={styles.ready}>
          <View style={styles.readyDot} />
          <Text style={styles.readyText}>
            Lector listo para el siguiente boleto
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Field({
  label,
  value,
  color,
  mono = false,
}: {
  label: string;
  value: string;
  color?: string;
  mono?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[mono ? styles.code : styles.value, color ? { color } : null]}
        selectable={mono}
      >
        {value}
      </Text>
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
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  metaDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.statusDot,
  },
  metaText: {
    ...typography.overline,
    fontSize: 12,
    letterSpacing: 0.6,
    color: colors.textMuted,
    flex: 1,
  },
  metaTime: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  card: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    paddingTop: spacing.xxl,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadows.cardRaised,
  },
  glow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 72,
    opacity: 0.6,
  },
  iconOuter: {
    width: 84,
    height: 84,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  iconInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    textAlign: 'center',
  },
  details: {
    alignSelf: 'stretch',
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceTint,
  },
  field: {
    gap: spacing.xxs,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  split: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
    borderBottomWidth: 0,
  },
  splitMain: {
    flex: 1,
    gap: spacing.xxs,
  },
  splitSide: {
    alignItems: 'flex-end',
    gap: spacing.xxs,
  },
  label: {
    ...typography.overline,
    fontSize: 12,
    letterSpacing: 0.6,
    color: colors.textMuted,
  },
  value: {
    fontFamily: fonts.medium,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  code: {
    fontFamily: 'monospace',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  footerText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
    flexShrink: 1,
  },
  ready: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  readyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  readyText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
});
