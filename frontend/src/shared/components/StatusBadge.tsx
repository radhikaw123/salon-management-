import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, useTheme, type AppTheme } from '@/shared/theme';

// Small tag such as COMPLETED or PAID (green), UNPAID (red), anything else in the theme tint
export function StatusBadge({ label }: { label: string }) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  const key = label.toUpperCase();
    const green = key === 'COMPLETED' || key === 'PAID' || key === 'ALLOCATED TO YOU';
  const red = key === 'UNPAID';
  const bg = green ? 'rgba(62, 142, 107, 0.16)' : red ? 'rgba(192, 68, 79, 0.14)' : t.accentSoft;
  const fg = green ? colors.success : red ? colors.danger : t.accent;

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </View>
  );
}

const makeStyles = (t: AppTheme) => StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  text: { fontFamily: fonts.sansBold, fontSize: 9, letterSpacing: 1.2 },
});