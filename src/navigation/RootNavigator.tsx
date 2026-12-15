import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ManualCodeScreen from '../screens/ManualCodeScreen';
import ResultScreen from '../screens/ResultScreen';
import SignInScreen from '../screens/SignInScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import { useSession } from '../state/SessionContext';
import { colors } from '../theme';
import TabNavigator from './TabNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Sin sesión: Bienvenida, Iniciar sesión y Recuperar contraseña.
 * Con sesión: la barra inferior (Inicio, Escanear, Historial), Resultado
 * y la ventana de Código manual.
 * Al iniciar o cerrar sesión, React Navigation cambia de grupo solo.
 */
export default function RootNavigator() {
  const { user } = useSession();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {user ? (
        <Stack.Group>
          <Stack.Screen name="Tabs" component={TabNavigator} />
          <Stack.Screen
            name="ResultadoValidacion"
            component={ResultScreen}
            options={{ animation: 'fade_from_bottom' }}
          />
          <Stack.Screen
            name="CodigoManual"
            component={ManualCodeScreen}
            options={{
              presentation: 'transparentModal',
              animation: 'fade',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
        </Stack.Group>
      ) : (
        <Stack.Group>
          <Stack.Screen name="Bienvenida" component={WelcomeScreen} />
          <Stack.Screen name="IniciarSesion" component={SignInScreen} />
          <Stack.Screen
            name="RecuperarContrasena"
            component={ForgotPasswordScreen}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}
