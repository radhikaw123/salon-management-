import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts, useTheme } from '@/shared/theme';

type Props<T extends string> = {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
};

export function SegmentedToggle<T extends string>({ options, value, onChange }: Props<T>) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const index = options.findIndex((o) => o.key === value);
  const itemWidth = Math.max(0, width - 8) / Math.max(1, options.length);
  const position = useRef(new Animated.Value(Math.max(0, index))).current;
  useEffect(() => {
    if (index < 0) return;
    const animation = Animated.timing(position, {
      toValue: index, duration: 230, easing: Easing.out(Easing.cubic),
      useNativeDriver: true, isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [index, position]);

  return (
    <LinearGradient colors={t.buttonGradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
      style={styles.wrap} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {index >= 0 && itemWidth > 0 && (
        <Animated.View pointerEvents="none" style={[styles.pill, {
          width: itemWidth, backgroundColor: t.mode === 'dark' ? '#FFFFFF' : t.surface,
          transform: [{ translateX: Animated.multiply(position, itemWidth) }],
        }]} />
      )}
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable key={o.key} accessibilityRole="tab" accessibilityState={{ selected: active }}
            onPress={() => onChange(o.key)} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
            <Text style={[styles.text, { color: active ? (t.mode === 'dark' ? '#000000' : t.text) : t.buttonText }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', padding: 4, borderRadius: 22 },
  pill: { position: 'absolute', top: 4, left: 4, height: 46, borderRadius: 18 },
  item: { flex: 1, height: 46, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.75 },
  text: { fontFamily: fonts.sansMedium, fontSize: 15 },
});
