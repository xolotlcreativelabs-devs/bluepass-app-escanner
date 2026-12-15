import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react-native';

import { colors, fonts, radius, shadows, spacing, typography } from '../theme';

type Props = TextInputProps & {
  label: string;
  /** Texto gris junto a la etiqueta, por ejemplo "(opcional)" */
  hint?: string;
  /** Muestra un asterisco rojo junto a la etiqueta */
  required?: boolean;
  /** Elemento a la derecha de la etiqueta, por ejemplo la insignia "Verificado" */
  badge?: React.ReactNode;
  /** Ícono dentro del campo, a la izquierda */
  leftIcon?: LucideIcon;
  /** Ícono dentro del campo, a la derecha */
  icon?: LucideIcon;
  /** Campo de contraseña con botón de ojo para mostrar u ocultar */
  password?: boolean;
  /** Texto de ayuda gris debajo del campo (se oculta si hay error) */
  helper?: string;
  /** Mensaje de error debajo del campo */
  error?: string;
};

/** Campo de formulario con etiqueta, íconos opcionales y mensaje de error. */
export default function TextField({
  label,
  hint,
  required = false,
  badge,
  leftIcon: LeftIcon,
  icon: Icon,
  password = false,
  helper,
  error,
  onFocus,
  onBlur,
  style,
  ...inputProps
}: Props) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  return (
    <View>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
          {hint ? <Text style={styles.hint}> {hint}</Text> : null}
        </Text>
        {badge}
      </View>

      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputFocused,
          error ? styles.inputError : null,
        ]}
      >
        {LeftIcon ? (
          <LeftIcon size={20} color={colors.textMuted} strokeWidth={2} />
        ) : null}
        <TextInput
          {...inputProps}
          secureTextEntry={password ? !revealed : inputProps.secureTextEntry}
          autoCapitalize={password ? 'none' : inputProps.autoCapitalize}
          accessibilityLabel={label}
          placeholderTextColor={colors.textSecondary}
          onFocus={event => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, style]}
        />
        {password ? (
          <Pressable
            onPress={() => setRevealed(current => !current)}
            accessibilityRole="button"
            accessibilityLabel={
              revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'
            }
            hitSlop={8}
          >
            {revealed ? (
              <EyeOff size={20} color={colors.textMuted} strokeWidth={2} />
            ) : (
              <Eye size={20} color={colors.textMuted} strokeWidth={2} />
            )}
          </Pressable>
        ) : Icon ? (
          <Icon size={20} color={colors.link} strokeWidth={2} />
        ) : null}
      </View>

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : helper ? (
        <Text style={styles.helper}>{helper}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
  },
  label: {
    ...typography.label,
    color: colors.textPrimary,
  },
  required: {
    color: colors.error,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textSecondary,
  },
  inputWrapper: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surface,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  inputFocused: {
    borderColor: colors.accent,
  },
  inputError: {
    borderColor: colors.error,
  },
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textPrimary,
  },
  helper: {
    ...typography.meta,
    color: colors.textSecondary,
    paddingTop: spacing.xs,
  },
  error: {
    ...typography.meta,
    color: colors.error,
    paddingTop: spacing.xs,
  },
});
