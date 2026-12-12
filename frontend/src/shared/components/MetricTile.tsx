import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';

type Props = { label: string; value: string; caption: string; filled?: boolean };

// Small cream KPI tile, same look as the dashboard tiles. Share a row with flex.
export function MetricTile({ label, value, caption, filled }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const grad = !!filled && t.mode !== 'light';
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  const brown = t.mode === 'color' ? brand.purple : t.text;

  const inner = (
    <>
      <Text
        style={[styles.label, { color: grad ? 'rgba(255,255,255,0.85)' : rose }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
      >
        {label}
      </Text>
      <View>
        <Text
          style={[styles.value, { color: grad ? brand.white : brown }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.65}
        >
          {value}
        </Text>
                <Text style={[styles.caption, { color: grad ? 'rgba(255,255,255,0.85)' : rose }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {caption}
        </Text>
      </View>
    </>
  );

  return (
    <View style={styles.wrap}>
      {grad ? (
        <LinearGradient colors={t.buttonGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
          {inner}
        </LinearGradient>
      ) : (
        <View style={[styles.tile, { backgroundColor: t.card }]}>{inner}</View>
      )}
    </View>
  );
}

const makeStyles = (t: AppTheme) => StyleSheet.create({
  wrap: { flex: 1, borderRadius: 20, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.2)' },
    tile: { borderRadius: 20, padding: 12, gap: 8 },
  label: { fontFamily: fonts.sans, fontSize: 9, letterSpacing: 1.2 },
  value: { fontFamily: fonts.headingBold, fontSize: 19 },
  caption: { fontFamily: fonts.sans, fontSize: 10, marginTop: 2 },
});
