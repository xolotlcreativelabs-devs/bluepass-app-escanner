import { StyleSheet } from 'react-native';

import { colors, fonts, spacing, typography } from '../../theme';

/** Estilos compartidos por Iniciar sesión y Recuperar contraseña. */
export const authStyles = StyleSheet.create({
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.7,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    paddingTop: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  footerText: {
    ...typography.body,
    fontSize: 15,
    color: colors.textMuted,
  },
  footerLink: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.primary,
  },
});
