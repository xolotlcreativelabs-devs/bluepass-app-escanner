import React, { useCallback, useState } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import RootNavigator from './src/navigation/RootNavigator';
import SplashScreen from './src/screens/SplashScreen';
import { ScannerProvider } from './src/state/ScannerContext';
import { SessionProvider } from './src/state/SessionContext';
import { colors } from './src/theme';

/** BluePass Acceso: app del personal que valida boletos en la entrada. */
export default function App() {
  const [booting, setBooting] = useState(true);
  const finishBoot = useCallback(() => setBooting(false), []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <SessionProvider>
        <ScannerProvider>
          {booting ? (
            <SplashScreen onFinish={finishBoot} />
          ) : (
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          )}
        </ScannerProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
