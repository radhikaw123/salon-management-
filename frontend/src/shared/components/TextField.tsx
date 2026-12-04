import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Animated,
  Easing,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  type TextInputProps,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, spacing } from '@/shared/theme';

const RADIUS = 18;
const BORDER = 1.5;
const COMET_W = 64;
const COMET_H = 3;
const LAP_MS = 2400; // time for one lap around the border

type Props = TextInputProps & {
  label: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

// points along the rounded-rectangle border, each with the direction of travel
function buildPath(w: number, h: number, r: number) {
  const pts: { x: number; y: number; deg: number }[] = [];
  const push = (x: number, y: number, deg: number) => pts.push({ x, y, deg });
  const arc = (cx: number, cy: number, from: number, to: number) => {
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const a = from + ((to - from) * i) / n;
      const rad = (a * Math.PI) / 180;
      push(cx + r * Math.cos(rad), cy + r * Math.sin(rad), a + 90);
    }
  };
  push(r, 0, 0);
  arc(w - r, r, -90, 0);
  arc(w - r, h - r, 0, 90);
  arc(r, h - r, 90, 180);
  arc(r, r, 180, 270);

  const clean = pts.filter((p, i) => i === 0 || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) > 0.01);
  const cum = [0];
  for (let i = 1; i < clean.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(clean[i].x - clean[i - 1].x, clean[i].y - clean[i - 1].y));
  }
  const total = cum[cum.length - 1];
  return {
    t: cum.map((c) => c / total),
    x: clean.map((p) => p.x),
    y: clean.map((p) => p.y),
    deg: clean.map((p) => `${p.deg}deg`),
  };
}

export function TextField({ label, error, containerStyle, onFocus, onBlur, style, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const run = useRef(new Animated.Value(0)).current;
  const show = useRef(new Animated.Value(0)).current;

  // the streak runs only while the field is focused
  useEffect(() => {
    Animated.timing(show, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: true }).start();
    if (!focused) return;
    run.setValue(0);
    const loop = Animated.loop(
      Animated.timing(run, { toValue: 1, duration: LAP_MS, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [focused, run, show]);

  const path = useMemo(
    () => (size.w > RADIUS * 2 && size.h > RADIUS * 2 ? buildPath(size.w, size.h, RADIUS) : null),
    [size],
  );

  const borderColor = error ? brand.danger : focused ? brand.rose : brand.fieldBorder;

  return (
    <View style={[styles.wrap, containerStyle]}>
      <View
        style={[styles.box, { borderColor }]}
        onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      >
        <TextInput
          {...rest}
          style={[styles.input, style]}
          placeholderTextColor={brand.placeholder}
          selectionColor={brand.rose}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />

        {path && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.comet,
              {
                opacity: show,
                transform: [
                  { translateX: run.interpolate({ inputRange: path.t, outputRange: path.x }) },
                  { translateY: run.interpolate({ inputRange: path.t, outputRange: path.y }) },
                  { rotate: run.interpolate({ inputRange: path.t, outputRange: path.deg }) },
                ],
              },
            ]}
          >
            <LinearGradient
              colors={[`${brand.rose}00`, `${brand.rose}55`]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.glow}
            />
            <LinearGradient
              colors={[`${brand.rose}00`, brand.rose]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        )}
      </View>

      <Text pointerEvents="none" style={styles.label}>
        {label}
      </Text>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 9, marginTop: spacing.sm },
  box: { height: 52, borderWidth: BORDER, borderRadius: RADIUS },
  input: {
    height: 52 - BORDER * 2,
    paddingHorizontal: 16,
    paddingVertical: 0,
    fontFamily: fonts.body,
    fontSize: 15,
    color: brand.fieldLabel,
  },
  label: {
    position: 'absolute',
    top: 1,
    left: 13,
    paddingHorizontal: 5,
    backgroundColor: brand.lavender,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    color: brand.rose,
  },
  error: { marginTop: 4, marginLeft: 14, fontFamily: fonts.body, fontSize: 11, color: brand.danger },
  comet: {
    position: 'absolute',
    left: -BORDER - COMET_W / 2,
    top: -BORDER - COMET_H / 2,
    width: COMET_W,
    height: COMET_H,
    borderRadius: COMET_H,
    overflow: 'visible',
  },
  glow: { position: 'absolute', left: 0, right: 0, top: -3, height: COMET_H + 6, borderRadius: 6 },
});