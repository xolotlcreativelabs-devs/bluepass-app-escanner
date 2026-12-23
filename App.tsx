import React, { useCallback, useState } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import RootNavigator from './src/navigation/RootNavigator';
import SplashScreen from './src/screens/SplashScreen';
import { ScannerProvider } from './src/state/ScannerContext';
import { SessionProvider, useSession } from './src/state/SessionContext';
import { colors } from './src/theme';

/**
 * El Splash se queda hasta que termine su animación y se sepa si hay una
 * sesión guardada; así no se ve Bienvenida un instante antes de Inicio.
 */
function AppContent() {
  const { ready } = useSession();
  const [splashDone, setSplashDone] = useState(false);
  const finishSplash = useCallback(() => setSplashDone(true), []);

  if (!splashDone || !ready) {
    return <SplashScreen onFinish={finishSplash} />;
  }
  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

/** BluePass Acceso: app del personal que valida boletos en la entrada. */
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <SessionProvider>
        <ScannerProvider>
          <AppContent />
        </ScannerProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
