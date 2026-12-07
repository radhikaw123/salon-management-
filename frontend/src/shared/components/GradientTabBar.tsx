import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { brand, fonts, gradients, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from './PressableScale';

type Props = BottomTabBarProps & { hidden?: string[] };

const WHITE = ['#FFFFFF', '#FFFFFF'] as const;

export function GradientTabBar({ state, descriptors, navigation, hidden = [] }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const insets = useSafeAreaInsets();
  const dark = t.mode === 'dark';

  const activeColor = dark ? '#000000' : brand.white;
  const idleColor = dark ? '#5B5B63' : 'rgba(255,255,255,0.75)';
  const pill = dark ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.22)';

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + 8 }]}>
      <LinearGradient
        colors={dark ? WHITE : gradients.button}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.bar}
      >
        {state.routes.map((route, index) => {
          if (hidden.includes(route.name)) return null;
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const color = focused ? activeColor : idleColor;
          const label = options.title ?? route.name;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name as never);
          };

          return (
            <PressableScale
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={onPress}
              style={[styles.item, focused && { backgroundColor: pill }]}
            >
              {options.tabBarIcon?.({ focused, color, size: 22 })}
              <Text style={[styles.label, { color }]} numberOfLines={1}>
                {label}
              </Text>
            </PressableScale>
          );
        })}
      </LinearGradient>
    </View>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    wrap: { position: 'absolute', left: 16, right: 16 },
    bar: {
      flexDirection: 'row',
      height: 70,
      borderRadius: 35,
      padding: 8,
      gap: 6,
      boxShadow: t.mode === 'dark' ? '0px 10px 24px rgba(0, 0, 0, 0.5)' : '0px 10px 24px rgba(107, 74, 58, 0.3)',
    },
    item: { flex: 1, borderRadius: 28, alignItems: 'center', justifyContent: 'center', gap: 3 },
    label: { fontFamily: fonts.sansMedium, fontSize: 12 },
  });