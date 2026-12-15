import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CalendarCheck,
  ScanQrCode,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react-native';

import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radius, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Bienvenida'>;

const logo = require('../assets/logo-full.png');

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: CalendarCheck,
    title: 'Consulta tus eventos',
    text: 'Revisa los eventos que tienes asignados',
  },
  {
    icon: ScanQrCode,
    title: 'Escanea las entradas',
    text: 'Valida cada boleto con su código QR en segundos',
  },
];

/**
 * 02 Bienvenida. Solo tiene "Iniciar sesión": las cuentas del personal
 * de acceso las crea el administrador.
 */
export default function WelcomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={[styles.hero, { paddingTop: insets.top + spacing.xl }]}>
        <Image
          source={logo}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="BluePass. Tu entrada a grandes momentos"
        />
      </View>

      <View style={styles.sheet}>
        <ScrollView
          contentContainerStyle={styles.sheetContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.intro}>
            <Text style={styles.title} accessibilityRole="header">
              Tu control de entrada a grandes momentos
            </Text>
            <Text style={styles.subtitle}>
              Valida los boletos de tus eventos asignados de forma rápida y
              segura.
            </Text>
          </View>

          <View style={styles.features}>
            {FEATURES.map(feature => {
              const Icon = feature.icon;
              return (
                <View key={feature.title} style={styles.feature}>
                  <View style={styles.featureIcon}>
                    <Icon size={22} color={colors.accent} strokeWidth={2} />
                  </View>
                  <View style={styles.featureTexts}>
                    <Text style={styles.featureTitle}>{feature.title}</Text>
                    <Text style={styles.featureText}>{feature.text}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>

        <View
          style={[
            styles.actions,
            { paddingBottom: spacing.xxl + insets.bottom },
          ]}
        >
          <Pressable
            onPress={() => navigation.navigate('IniciarSesion')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>Iniciar sesión</Text>
          </Pressable>
          <View style={styles.note}>
            <ShieldCheck
              size={14}
              color={colors.textSecondary}
              strokeWidth={2}
            />
            <Text style={styles.noteText}>
              Acceso exclusivo para personal autorizado
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  hero: {
    alignItems: 'center',
    paddingBottom: spacing.xxxl + spacing.lg,
  },
  logo: {
    width: 200,
    height: 186,
  },
  sheet: {
    flex: 1,
    marginTop: -spacing.xl,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  sheetContent: {
    gap: spacing.xxl,
    paddingTop: spacing.xxxl,
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  intro: {
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    textAlign: 'center',
  },
  features: {
    gap: spacing.lg,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentBackground,
  },
  featureTexts: {
    flex: 1,
  },
  featureTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  featureText: {
    ...typography.body,
    color: colors.textMuted,
  },
  actions: {
    gap: spacing.lg,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xxl,
  },
  primary: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
  },
  primaryText: {
    ...typography.button,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  noteText: {
    ...typography.meta,
    color: colors.textSecondary,
  },
});
