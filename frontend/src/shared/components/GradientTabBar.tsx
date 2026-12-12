import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { brand, fonts, gradients, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from './PressableScale';

type Props = BottomTabBarProps & { hidden?: string[] };

const BAR_PADDING = 8;
const TAB_GAP = 6;
const TINT = gradients.button.map((c) => `${c}8C`) as unknown as readonly [string, string, ...string[]];
const TINT_DARK = ['rgba(255,255,255,0.45)', 'rgba(255,255,255,0.45)'] as const;
const TINT_LIGHT = ['rgba(0,0,0,0.88)', 'rgba(0,0,0,0.88)'] as const;

export function GradientTabBar({ state, descriptors, navigation, hidden = [] }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const insets = useSafeAreaInsets();
  const dark = t.mode === 'dark';
  const glassy = t.mode !== 'color'; // glass only in the light and dark themes

  const activeColor = dark ? '#000000' : brand.white;
    const idleColor = dark ? 'rgba(0,0,0,0.62)' : 'rgba(255,255,255,0.82)';
  const pillGlass = dark
    ? (['rgba(0,0,0,0.16)', 'rgba(0,0,0,0.06)'] as const)
    : (['rgba(255,255,255,0.5)', 'rgba(255,255,255,0.14)'] as const);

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

  // the sliding highlight and the tab buttons, shared by both bar styles
  const content = (
    <>
      {pillWidth > 0 && activeIndex >= 0 && (
        <View pointerEvents="none" style={styles.pillTrack}>
          <Animated.View
            style={[
              styles.pill,
              glassy && styles.pillShadow,
              { width: pillWidth, transform: [{ translateX: x }, { scaleX: stretch }] },
            ]}
          >
            {glassy ? (
              <View style={styles.pillClip}>
                            <BlurView intensity={90} tint="light" style={StyleSheet.absoluteFill} />
                <LinearGradient
                  colors={pillGlass}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
              </View>
            ) : (
              <View style={styles.pillFlat} />
            )}
          </Animated.View>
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
    </>
  );

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + 8 }]}>
      {glassy ? (
        <View style={styles.bar} onLayout={event => setBarWidth(event.nativeEvent.layout.width)}>
          <View pointerEvents="none" style={styles.glass}>
            <BlurView intensity={55} tint="light" style={StyleSheet.absoluteFill} />
            <LinearGradient
             colors={dark ? TINT_DARK : t.mode === 'light' ? TINT_LIGHT : TINT}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
                            colors={['rgba(255,255,255,0.55)', 'rgba(255,255,255,0)']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.shine}
            />
          </View>
          {content}
        </View>
      ) : (
        <LinearGradient
          colors={gradients.button}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.bar}
          onLayout={event => setBarWidth(event.nativeEvent.layout.width)}
        >
          {content}
        </LinearGradient>
      )}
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
      boxShadow: t.mode === 'color' ? '0px 10px 24px rgba(107, 74, 58, 0.3)' : t.mode === 'dark' ? '0px 10px 24px rgba(0, 0, 0, 0.5)' : '0px 10px 24px rgba(0, 0, 0, 0.25)',
    },
    glass: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: 35,
      overflow: 'hidden',
      borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.75)',
    },
        shine: { position: 'absolute', top: 0, left: 0, right: 0, height: '60%' },
    pillTrack: { position: 'absolute', top: BAR_PADDING, bottom: BAR_PADDING, left: BAR_PADDING, right: BAR_PADDING },
    pill: { height: '100%', borderRadius: 28 },
    pillShadow: {
      boxShadow: t.mode === 'dark' ? '0px 6px 14px rgba(0, 0, 0, 0.25)' : '0px 6px 14px rgba(43, 30, 25, 0.28)',
    },
    pillClip: {
      flex: 1,
      borderRadius: 28,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: t.mode === 'dark' ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.55)',
    },
    pillFlat: { flex: 1, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.22)' },
    item: { flex: 1, borderRadius: 28, alignItems: 'center', justifyContent: 'center', gap: 3 },
    label: { fontFamily: fonts.sansMedium, fontSize: 12 },
  });