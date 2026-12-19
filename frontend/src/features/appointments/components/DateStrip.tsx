import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from '@/shared/components/PressableScale';
import { MONTH_SHORT } from '@/features/staff/format';

type Props = {
  value: string; // 'all' or the day offset as text ('0' = today)
  onChange: (key: string) => void;
  hideAll?: boolean;
};

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// "All dates" plus today and the next 6 days
export function DateStrip({ value, onChange, hideAll = false }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  const days = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      return {
        key: String(i),
        top: i === 0 ? 'Today' : WEEK[d.getDay()],
        date: d.getDate(),
        month: MONTH_SHORT[d.getMonth()],
      };
    });
  }, []);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {!hideAll && (
        <Chip active={value === 'all'} onPress={() => onChange('all')} styles={styles} gradient={t.mode === 'dark' ? ['#FFFFFF', '#FFFFFF'] : t.buttonGradient} label="All dates" />
      )}
      {days.map((d) => (
        <Chip
          key={d.key}
          active={value === d.key}
          onPress={() => onChange(d.key)}
          styles={styles}
          gradient={t.mode === 'dark' ? ['#FFFFFF', '#FFFFFF'] : t.buttonGradient}
          top={d.top}
          date={String(d.date)}
          bottom={d.month}
        />
      ))}
    </ScrollView>
  );
}

type ChipProps = {
  active: boolean;
  onPress: () => void;
  styles: ReturnType<typeof makeStyles>;
  gradient: readonly [string, string, ...string[]];
  label?: string;
  top?: string;
  date?: string;
  bottom?: string;
};

function Chip({ active, onPress, styles, gradient, label, top, date, bottom }: ChipProps) {
  const inner = label ? (
    <Text style={[styles.allText, active && styles.textOn]}>{label}</Text>
  ) : (
    <>
      <Text style={[styles.top, active && styles.textOn]}>{top}</Text>
      <Text style={[styles.date, active && styles.textOn]}>{date}</Text>
      <Text style={[styles.top, active && styles.textOn]}>{bottom}</Text>
    </>
  );

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, !active && styles.chipIdle]}
    >
      {active ? (
        <LinearGradient colors={gradient} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.fill}>
          {inner}
        </LinearGradient>
      ) : (
        <View style={styles.fill}>{inner}</View>
      )}
    </PressableScale>
  );
}

const makeStyles = (t: AppTheme) => {
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  const brown = t.mode === 'color' ? brand.purple : t.text;
  return StyleSheet.create({
    row: { gap: 10, paddingVertical: 6, paddingHorizontal: 2 },
    chip: { width: 64, height: 86, borderRadius: 20, overflow: 'hidden' },
    chipIdle: { backgroundColor: t.surface, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.2)' },
    fill: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
    allText: { fontFamily: fonts.sansMedium, fontSize: 12, color: t.text, textAlign: 'center' },
    top: { fontFamily: fonts.sans, fontSize: 11, color: rose },
    date: { fontFamily: fonts.headingBold, fontSize: 24, color: brown },
    textOn: { color: t.mode === 'dark' ? '#000000' : t.buttonText },
  });
};
