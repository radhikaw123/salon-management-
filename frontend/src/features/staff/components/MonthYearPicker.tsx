import React, { useMemo, useState } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { fonts, useTheme, type AppTheme } from '@/shared/theme';
import { FilterChip } from './FilterChip';

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type Props = {
  label: string;
  value: string; // 'all' or `${year}-${monthIndex}`
  onSelect: (key: string) => void;
};

export function MonthYearPicker({ label, value, onSelect }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const now = new Date();
  const [open, setOpen] = useState(false);
  const [selYear, selMonth] = value === 'all' ? [-1, -1] : value.split('-').map(Number);
  const [year, setYear] = useState(now.getFullYear());
  const grad = t.mode === 'color' ? (['#C27D88', '#6b4a3a', '#B56B78'] as const) : t.buttonGradient;

  const show = () => {
    setYear(selYear > 0 ? selYear : now.getFullYear());
    setOpen(true);
  };
  const pick = (key: string) => {
    onSelect(key);
    setOpen(false);
  };

  return (
    <View style={styles.anchor}>
      <FilterChip
        icon="calendar"
        label={label}
        active={value !== 'all'}
        trailingIcon="chevron-down"
        onPress={show}
        align="start"
      />
      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityLabel="Close" style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.card} onPress={() => {}}>
            <View style={styles.yearRow}>
              <Pressable hitSlop={10} onPress={() => setYear((y) => y - 1)} style={styles.arrow}>
                <Feather name="chevron-left" size={20} color={t.text} />
              </Pressable>
              <Text style={styles.year}>{year}</Text>
              <Pressable
                hitSlop={10}
                disabled={year >= now.getFullYear()}
                onPress={() => setYear((y) => y + 1)}
                style={[styles.arrow, year >= now.getFullYear() && { opacity: 0.3 }]}
              >
                <Feather name="chevron-right" size={20} color={t.text} />
              </Pressable>
            </View>

            <View style={styles.grid}>
              {SHORT.map((m, i) => {
                const future = year > now.getFullYear() || (year === now.getFullYear() && i > now.getMonth());
                const selected = year === selYear && i === selMonth;
                const inner = <Text style={[styles.monthText, selected && styles.monthTextOn]}>{m}</Text>;
                return (
                  <Pressable
                    key={m}
                    disabled={future}
                    onPress={() => pick(`${year}-${i}`)}
                    style={[styles.cell, future && { opacity: 0.35 }]}
                  >
                    {selected ? (
                      <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.pill}>
                        {inner}
                      </LinearGradient>
                    ) : (
                      <View style={[styles.pill, styles.pillIdle]}>{inner}</View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Pressable onPress={() => pick('all')} hitSlop={8} style={styles.allBtn}>
              <Text style={styles.allText}>Show all dates</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const makeStyles = (t: AppTheme) => StyleSheet.create({
  anchor: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 340, backgroundColor: t.surface, borderRadius: 24, padding: 18 },
  yearRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  arrow: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: t.accentSoft },
  year: { fontFamily: fonts.heading, fontSize: 24, color: t.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '33.33%', padding: 4 },
  pill: { height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pillIdle: { backgroundColor: t.card },
  monthText: { fontFamily: fonts.sansMedium, fontSize: 14, color: t.mode === 'color' ? '#BA6B78' : t.text },
  monthTextOn: { color: t.buttonText },
  allBtn: { alignSelf: 'center', marginTop: 12 },
  allText: { fontFamily: fonts.sansBold, fontSize: 13, color: t.accent, textDecorationLine: 'underline' },
});