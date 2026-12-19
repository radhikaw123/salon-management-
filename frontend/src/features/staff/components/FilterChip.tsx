import React, { useMemo } from 'react';
import { Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from '@/shared/components/PressableScale';
import { LinearGradient } from 'expo-linear-gradient';

type IconName = React.ComponentProps<typeof Feather>['name'];

type Props = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  trailingIcon?: IconName;
  active?: boolean;
  align?: 'center' | 'start';
};

export function FilterChip({ label, onPress, icon, trailingIcon, active = false, align = 'center' }: Props) {
  const t = useTheme();
  const dark = t.mode === 'dark';
  const styles = useMemo(() => makeStyles(t), [t]);
    const color = active ? (dark ? '#000000' : t.buttonText) : t.mode === 'color' ? brand.rose : t.textMuted;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
                 style={[
        styles.chip,
        align === 'center' ? styles.center : styles.start,
        active && dark && { backgroundColor: '#FFFFFF' },
      ]}
    >
      {active && !dark && (
  <LinearGradient
    colors={t.mode === 'color' ? ['#C27D88', '#6b4a3a', '#B56B78'] : t.buttonGradient}
    start={{ x: 0, y: 0.5 }}
    end={{ x: 1, y: 0.4 }}
    style={[StyleSheet.absoluteFill, { borderRadius: 14 }]}
  />
)}
      {icon && <Feather name={icon} size={16} color={color} />}
      <Text style={[styles.text, { color }]} numberOfLines={1}>
        {label}
      </Text>
      {trailingIcon && (
        <Feather name={trailingIcon} size={16} color={color} style={styles.trailing} />
      )}
    </PressableScale>
  );
}

const makeStyles = (t: AppTheme) => StyleSheet.create({
  chip: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: t.card,
    boxShadow: '0px 6px 16px rgba(104, 51, 124, 0.12)',
  },
  center: { justifyContent: 'center', paddingHorizontal: 12 },
  start: { paddingHorizontal: 16 },
  active: {},
  text: { flexShrink: 1, fontFamily: fonts.sansMedium, fontSize: 14, color: t.text },
   
  trailing: { marginLeft: 'auto' },
});
