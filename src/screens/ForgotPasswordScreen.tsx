import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SendHorizontal } from 'lucide-react-native';

import AuthButton from '../components/auth/AuthButton';
import AuthHeader from '../components/auth/AuthHeader';
import FormAlert from '../components/auth/FormAlert';
import { authStyles } from '../components/auth/authStyles';
import TextField from '../components/TextField';
import type { RootStackParamList } from '../navigation/types';
import { errorMessage } from '../services/apiClient';
import { requestPasswordReset } from '../services/authService';
import { colors, fonts, spacing, typography } from '../theme';
import { isValidEmail } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'RecuperarContrasena'>;

/** 04 Recuperar contraseña: envía un enlace al correo. */
export default function ForgotPasswordScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string>();

  const submit = async () => {
    if (loading) {
      return;
    }
    if (!email.trim()) {
      setError('Escribe tu correo electrónico.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Revisa el formato del correo.');
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      setSentTo(email.trim());
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <AuthHeader onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: spacing.xxxl + insets.bottom },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View>
          <Text style={styles.title} accessibilityRole="header">
            ¿Olvidaste tu contraseña?
          </Text>
          <Text style={styles.subtitle}>
            Ingresa tu correo electrónico y te enviaremos las instrucciones para
            recuperar tu cuenta.
          </Text>
        </View>

        <TextField
          label="Correo electrónico"
          badge={<Text style={styles.required}>Requerido</Text>}
          value={email}
          onChangeText={value => {
            setEmail(value);
            setError(undefined);
          }}
          placeholder="ejemplo@correo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={submit}
          error={error}
        />

        {sentTo ? (
          <FormAlert
            tone="success"
            message={`Si ${sentTo} tiene una cuenta, te llegará un correo con el enlace para crear una nueva contraseña.`}
          />
        ) : null}

        <AuthButton
          label={sentTo ? 'Reenviar instrucciones' : 'Enviar instrucciones'}
          icon={SendHorizontal}
          onPress={submit}
          loading={loading}
        />

        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="link"
          hitSlop={8}
          style={styles.back}
        >
          <Text style={styles.backText}>Volver a iniciar sesión</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: spacing.xl,
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.xxl,
  },
  title: authStyles.title,
  subtitle: authStyles.subtitle,
  required: {
    ...typography.meta,
    fontSize: 13,
    color: colors.link,
  },
  back: {
    alignSelf: 'center',
  },
  backText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.primary,
  },
});
