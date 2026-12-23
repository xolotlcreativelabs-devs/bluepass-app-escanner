import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Keyboard, X } from 'lucide-react-native';

import ActionButton from '../components/ActionButton';
import TextField from '../components/TextField';
import type { RootStackParamList } from '../navigation/types';
import { MANUAL_CODE_PATTERN, normalizeCode } from '../services/accessService';
import { useScanner } from '../state/ScannerContext';
import { colors, fonts, radius, spacing, typography } from '../theme';
import { vibrateFor } from '../utils/feedback';

type Props = NativeStackScreenProps<RootStackParamList, 'CodigoManual'>;

/** Con el backend, el código del boleto es el texto del QR: 64 caracteres. */
const QR_TEXT_PATTERN = /^[a-f0-9]{64}$/;

/**
 * Código manual: para cuando el QR está dañado o la pantalla del cliente
 * no se puede leer. Se escribe el ID de entrada que aparece en el boleto.
 */
export default function ManualCodeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { remote, activeEvent, validate } = useScanner();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) {
      return;
    }
    const clean = remote
      ? code.replace(/\s+/g, '').toLowerCase()
      : normalizeCode(code);
    if (!clean) {
      setError('Escribe el código del boleto.');
      return;
    }
    if (remote && !QR_TEXT_PATTERN.test(clean)) {
      setError(
        `El código debe tener 64 letras (a-f) y números; escribiste ${clean.length}.`,
      );
      return;
    }
    if (!remote && !MANUAL_CODE_PATTERN.test(clean)) {
      setError('Usa solo letras, números y guiones. Ejemplo: TKT-8891-A12');
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      const record = await validate(clean, 'manual');
      vibrateFor(record.outcome);
      // Se cambia esta ventana por el resultado; al regresar, vuelve al escáner.
      navigation.replace('ResultadoValidacion', { record });
    } catch (caught) {
      setLoading(false);
      setError(
        caught instanceof Error ? caught.message : 'No se pudo validar.',
      );
    }
  };

  return (
    <View style={styles.backdrop}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
        disabled={loading}
      />

      <View
        style={[styles.sheet, { paddingBottom: spacing.xl + insets.bottom }]}
      >
        <View style={styles.header}>
          <View style={styles.icon}>
            <Keyboard size={22} color={colors.primary} strokeWidth={2} />
          </View>
          <View style={styles.headerTexts}>
            <Text style={styles.title} accessibilityRole="header">
              Código manual
            </Text>
            {activeEvent ? (
              <Text style={styles.event} numberOfLines={1}>
                {activeEvent.name}
              </Text>
            ) : null}
          </View>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            hitSlop={8}
            disabled={loading}
          >
            <X size={24} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
        </View>

        <Text style={styles.text}>
          {remote
            ? 'Escribe el código que aparece debajo del QR del boleto, sin espacios.'
            : 'Escribe el ID de entrada que aparece debajo del código QR del boleto.'}
        </Text>

        <TextField
          label={remote ? 'Código del boleto' : 'ID de entrada'}
          value={code}
          onChangeText={value => {
            setCode(value);
            setError(undefined);
          }}
          placeholder={remote ? '64 letras y números' : 'TKT-8891-A12'}
          autoCapitalize={remote ? 'none' : 'characters'}
          autoCorrect={false}
          autoFocus
          returnKeyType="go"
          onSubmitEditing={submit}
          error={error}
        />

        <ActionButton
          label="Validar boleto"
          onPress={submit}
          loading={loading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.backdrop,
  },
  sheet: {
    gap: spacing.lg,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.divider,
  },
  headerTexts: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.textPrimary,
  },
  event: {
    ...typography.meta,
    fontSize: 13,
    color: colors.textMuted,
  },
  text: {
    ...typography.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
  },
});
