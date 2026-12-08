import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { brand, fonts, gradients, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from './PressableScale';

type Props = BottomTabBarProps & { hidden?: string[] };

const BAR_PADDING = 8;
const TAB_GAP = 6;
const WHITE = ['#FFFFFF', '#FFFFFF'] as const;

export function GradientTabBar({ state, descriptors, navigation, hidden = [] }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const insets = useSafeAreaInsets();
  const dark = t.mode === 'dark';

  const activeColor = dark ? '#000000' : brand.white;
  const idleColor = dark ? '#5B5B63' : 'rgba(255,255,255,0.75)';
  const pill = dark ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.22)';

  const routes = state.routes.filter(route => !hidden.includes(route.name));
  const activeIndex = routes.findIndex(route => route.key === state.routes[state.index]?.key);
  const [barWidth, setBarWidth] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(true);
  const x = useRef(new Animated.Value(0)).current;
  const stretch = useRef(new Animated.Value(1)).current;
  const previous = useRef<{ index: number; width: number } | null>(null);
  const pillWidth = routes.length ? Math.max(0, (barWidth - 2 * BAR_PADDING - (routes.length - 1) * TAB_GAP) / routes.length) : 0;

  useEffect(() => {
    let active = true;
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (active) setReduceMotion(value);
    }).catch(() => {});
    return () => { active = false; sub.remove(); };
  }, []);

  useEffect(() => {
    const last = previous.current;
    if (activeIndex < 0 || !pillWidth) {
      previous.current = null;
      return;
    }
    const target = activeIndex * (pillWidth + TAB_GAP);
    previous.current = { index: activeIndex, width: pillWidth };
    if (reduceMotion || !last || last.width !== pillWidth || last.index === activeIndex) {
      x.setValue(target);
      stretch.setValue(1);
      return;
    }
    const animation = Animated.parallel([
      Animated.spring(x, { toValue: target, stiffness: 250, damping: 23, mass: 0.75, useNativeDriver: true }),
      Animated.sequence([
        Animated.timing(stretch, { toValue: 1.28, duration: 95, useNativeDriver: true }),
        Animated.spring(stretch, { toValue: 1, stiffness: 275, damping: 23, mass: 0.7, useNativeDriver: true }),
      ]),
    ]);
    animation.start();
    return () => animation.stop();
  }, [activeIndex, pillWidth, reduceMotion, stretch, x]);

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + 8 }]}>
      <LinearGradient
        colors={dark ? WHITE : gradients.button}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.bar}
        onLayout={event => setBarWidth(event.nativeEvent.layout.width)}
      >
        {pillWidth > 0 && activeIndex >= 0 && (
          <View pointerEvents="none" style={styles.pillTrack}>
            <Animated.View style={[styles.pill, {
              width: pillWidth, backgroundColor: pill,
              transform: [{ translateX: x }, { scaleX: stretch }],
            }]} />
          </View>
        )}
        {routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = activeIndex === index;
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
              style={styles.item}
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
      padding: BAR_PADDING,
      gap: TAB_GAP,
      boxShadow: t.mode === 'dark' ? '0px 10px 24px rgba(0, 0, 0, 0.5)' : '0px 10px 24px rgba(107, 74, 58, 0.3)',
    },
    pillTrack: { position: 'absolute', top: BAR_PADDING, bottom: BAR_PADDING, left: BAR_PADDING, right: BAR_PADDING },
    pill: { height: '100%', borderRadius: 28 },
    item: { flex: 1, borderRadius: 28, alignItems: 'center', justifyContent: 'center', gap: 3 },
    label: { fontFamily: fonts.sansMedium, fontSize: 12 },
  });
