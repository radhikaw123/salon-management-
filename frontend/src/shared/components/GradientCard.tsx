import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, gradients } from '@/shared/theme';
import { useTheme } from '@/shared/theme';   // drop brand, it's now unused

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;        // outer spacing (margin)
  contentStyle?: StyleProp<ViewStyle>; // inner layout
  diagonal?: boolean;
  tone?: 'gradient' | 'cream';
};

// Hero card: button gradient (or cream), soft shadow and two decorative rings
export function GradientCard({ children, style, contentStyle, diagonal = false, tone = 'gradient' }: Props) {
  const t = useTheme();
  if (tone === 'cream') {
    return (
      <View style={[styles.shadow, styles.creamShadow, style]}>
        <View style={[styles.card, styles.cream,{ backgroundColor: t.card }, contentStyle]}>
          <View pointerEvents="none" style={[styles.ringBig, styles.creamRingBig]} />
          <View pointerEvents="none" style={[styles.ringSmall, styles.creamRingSmall]} />
          {children}
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.shadow, style]}>
      <LinearGradient
        colors={t.buttonGradient}
        start={diagonal ? { x: 0, y: 0 } : { x: 0.5, y: 0 }}
        end={diagonal ? { x: 1, y: 1 } : { x: 0.5, y: 1 }}
        style={[styles.card, contentStyle]}
      >
        <View pointerEvents="none" style={styles.ringBig} />
        <View pointerEvents="none" style={styles.ringSmall} />
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 26,
    boxShadow: '0px 8px 16px rgba(107, 74, 58, 0.35)',
  },
  creamShadow: { boxShadow: '0px 8px 20px rgba(107, 74, 58, 0.14)' },
  card: { borderRadius: 26, padding: 22, overflow: 'hidden' },
  cream: { backgroundColor: brand.cream },
  ringBig: {
    position: 'absolute',
    right: -70,
    bottom: -90,
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  ringSmall: {
    position: 'absolute',
    right: -20,
    bottom: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  creamRingBig: { borderColor: 'rgba(107, 74, 58, 0.12)' },
  creamRingSmall: { backgroundColor: 'rgba(107, 74, 58, 0.06)' },
});