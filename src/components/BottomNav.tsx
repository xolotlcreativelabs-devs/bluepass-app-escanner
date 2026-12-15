import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { History, House, ScanQrCode } from 'lucide-react-native';

import { colors, fonts, shadows, spacing } from '../theme';

const ICONS = {
  Inicio: House,
  Historial: History,
} as const;

/**
 * Barra inferior del diseño: Inicio, Escanear (botón central elevado)
 * e Historial.
 */
export default function BottomNav({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.bar, { paddingBottom: spacing.sm + insets.bottom }]}
      accessibilityRole="tablist"
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        if (route.name === 'Escanear') {
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel="Escanear"
              style={styles.item}
            >
              <View
                style={[
                  styles.center,
                  {
                    backgroundColor: focused
                      ? colors.primary
                      : colors.navCenter,
                  },
                ]}
              >
                <ScanQrCode
                  size={30}
                  color={colors.textOnPrimary}
                  strokeWidth={2}
                />
              </View>
              <Text style={[styles.label, focused && styles.labelActive]}>
                Escanear
              </Text>
            </Pressable>
          );
        }

        const Icon = ICONS[route.name as keyof typeof ICONS];
        const color = focused ? colors.primary : colors.textMuted;
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={route.name}
            style={styles.item}
          >
            {Icon ? (
              <Icon size={26} color={color} strokeWidth={focused ? 2.5 : 2} />
            ) : null}
            <Text style={[styles.label, focused && styles.labelActive]}>
              {route.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: spacing.sm,
    backgroundColor: colors.navBackground,
    ...shadows.nav,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  center: {
    width: 56,
    height: 56,
    marginTop: -28,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.cardRaised,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.primary,
  },
});
