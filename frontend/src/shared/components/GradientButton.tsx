import React from 'react';
import { Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, gradients, fonts, borderRadius } from '@/shared/theme';
import { PressableScale } from './PressableScale';
import { useTheme } from '@/shared/theme';
type Props = {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
  invertInDark?: boolean;
};

export function GradientButton({ title, onPress, style ,compact = false, invertInDark = false }: Props) {
  const t = useTheme();
  const white = invertInDark && t.mode === 'dark';
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={[styles.wrap, style]}
    >
      <LinearGradient
        colors={white ? ['#FFFFFF', '#FFFFFF'] : t.buttonGradient}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.gradient}
      >
        <Text style={[styles.text, { color: white ? '#000000' : t.buttonText }]}>{title}</Text>
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
        boxShadow: '0px 8px 18px rgba(107, 74, 58, 0.3)',
  },
  gradient: { height: 52, alignItems: 'center', justifyContent: 'center' },
  text: { color: brand.white, fontFamily: fonts.bodySemi, fontSize: 15 },
});
