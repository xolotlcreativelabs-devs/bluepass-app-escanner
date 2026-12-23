import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AuthButton from '../components/auth/AuthButton';
import AuthHeader from '../components/auth/AuthHeader';
import FormAlert from '../components/auth/FormAlert';
import { authStyles } from '../components/auth/authStyles';
import TextField from '../components/TextField';
import type { RootStackParamList } from '../navigation/types';
import { useSession } from '../state/SessionContext';
import { colors, fonts, spacing, typography } from '../theme';
import { isValidEmail } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'IniciarSesion'>;

type Errors = { email?: string; password?: string };

/**
 * 03 Iniciar sesión (CK-01). Correo y contraseña, o Google. Las cuentas del
 * personal las crea el administrador, por eso no hay "Crear cuenta" y Google
 * solo deja entrar a cuentas que ya son de personal.
 */
export default function SignInScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { signIn, signInWithGoogle } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const continueWithGoogle = async () => {
    if (loading || googleLoading) {
      return;
    }
    setServerError(undefined);
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    if (!result.ok) {
      setGoogleLoading(false);
      if (!result.cancelled) {
        setServerError(result.message);
      }
    }
    // Si entra, la navegación cambia sola a Inicio.
  };

  const submit = async () => {
    if (loading || googleLoading) {
      return;
    }
    const next: Errors = {};
    if (!email.trim()) {
      next.email = 'Escribe tu correo electrónico.';
    } else if (!isValidEmail(email)) {
      next.email = 'Revisa el formato del correo.';
    }
    if (!password) {
      next.password = 'Escribe tu contraseña.';
    }
    setErrors(next);
    setServerError(undefined);
    if (next.email || next.password) {
      return;
    }

    setLoading(true);
    const result = await signIn(email, password);
    if (!result.ok) {
      setServerError(result.message);
      setLoading(false);
    }
    // Si entra, la navegación cambia sola a Inicio.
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
            Control de Acceso
          </Text>
          <Text style={styles.subtitle}>Inicia sesión para continuar</Text>
        </View>

        <View style={styles.form}>
          <TextField
            label="Correo electrónico"
            value={email}
            onChangeText={value => {
              setEmail(value);
              setErrors(current => ({ ...current, email: undefined }));
            }}
            placeholder="ejemplo@correo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            error={errors.email}
          />
          <View>
            <TextField
              label="Contraseña"
              value={password}
              onChangeText={value => {
                setPassword(value);
                setErrors(current => ({ ...current, password: undefined }));
              }}
              placeholder="Tu contraseña"
              password
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
              error={errors.password}
            />
            <Pressable
              onPress={() => navigation.navigate('RecuperarContrasena')}
              accessibilityRole="link"
              hitSlop={8}
              style={styles.forgot}
            >
              <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
            </Pressable>
          </View>
        </View>

        {serverError ? <FormAlert message={serverError} /> : null}

        <AuthButton
          label="Iniciar sesión"
          onPress={submit}
          loading={loading}
          disabled={googleLoading}
        />

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>O continúa con</Text>
          <View style={styles.line} />
        </View>

        <AuthButton
          label="Continuar con Google"
          variant="outline"
          onPress={continueWithGoogle}
          loading={googleLoading}
          disabled={loading}
        />

        <Text style={styles.help}>
          ¿No tienes acceso? Pide al administrador del evento que te asigne.
        </Text>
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
  form: {
    gap: spacing.lg,
  },
  forgot: {
    alignSelf: 'flex-end',
    paddingTop: spacing.md,
  },
  forgotText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.link,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  dividerText: {
    ...typography.meta,
    fontSize: 13,
    color: colors.textSecondary,
  },
  help: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
