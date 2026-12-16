import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { sheetContent } from '@/shared/components/SheetParts';
import { PressableScale } from '@/shared/components/PressableScale';
import { GradientButton } from '@/shared/components/GradientButton';
import { CalendarPicker } from '@/shared/components/CalendarPicker';
import { FilterDropdown } from '@/features/staff/components/FilterDropdown';
import { formatFullDate } from '@/features/staff/format';
import { formatRupee } from '../../../shared/api/mockData';
import { STAFF_PAYOUTS, daysBetween, payoutFor } from '../payout';

export type PayoutRequest = { who: string; from: Date; to: Date; paidDays: number };

type Props = {
  visible: boolean;
  onClose: () => void;
  onGenerate: (request: PayoutRequest) => void;
};

const OPTIONS = [
  { key: 'all', label: 'All employees' },
  ...STAFF_PAYOUTS.map((p) => ({ key: p.name, label: p.name })),
];

const dayOnly = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Popup to generate payouts: name, date range and an auto-calculated payment
export function PayoutSheet({ visible, onClose, onGenerate }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  const today = dayOnly(new Date());

  const [who, setWho] = useState('all');
  const [from, setFrom] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [to, setTo] = useState(today);
  const [active, setActive] = useState<'from' | 'to'>('from');
  const [holidays, setHolidays] = useState(0);
  const [halfDays, setHalfDays] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const now = dayOnly(new Date());
    setWho('all');
    setFrom(new Date(now.getFullYear(), now.getMonth(), 1));
    setTo(now);
    setActive('from');
    setHolidays(0);
    setHalfDays(0);
  }, [visible]);

  const pick = (d: Date) => {
    if (active === 'from') {
      setFrom(d);
      if (d > to) setTo(d);
      setActive('to');
    } else if (d < from) {
      setFrom(d);
    } else {
      setTo(d);
    }
  };

  const days = daysBetween(from, to);
  const validCounts = holidays + halfDays <= days;
  const paidDays = Math.max(0, days - holidays - halfDays / 2);
  const people = STAFF_PAYOUTS.filter((p) => who === 'all' || p.name === who);
  const payment = validCounts ? people.reduce((n, p) => n + payoutFor(p, paidDays), 0) : null;

  const Section = ({ title, tinted, children }: { title: string; tinted?: boolean; children: React.ReactNode }) => (
    <View style={[styles.section, tinted && styles.sectionTinted]}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  const DateField = ({ label, date, on, onPress }: { label: string; date: Date; on: boolean; onPress: () => void }) => (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${label} date ${formatFullDate(date)}`}
      onPress={onPress}
      style={[styles.field, on && styles.fieldOn]}
    >
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{formatFullDate(date)}</Text>
    </PressableScale>
  );

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <LinearGradient
          colors={t.avatarGradient}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.avatar}
        >
          <Feather name="file-text" size={26} color={brand.white} />
        </LinearGradient>
        <View style={styles.headerText}>
          <Text style={[styles.eyebrow, { color: rose }]}>STAFF PAYOUTS</Text>
          <Text style={styles.title}>Generate payout</Text>
        </View>
        <PressableScale accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
          <Feather name="x" size={20} color={t.mode === 'color' ? brand.purple : t.text} />
        </PressableScale>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={sheetContent}>
        <Section title="NAME">
          <View style={styles.row}>
            <FilterDropdown
              icon="users"
              label={who === 'all' ? 'All employees' : who}
              options={OPTIONS}
              value={who}
              onSelect={setWho}
            />
          </View>
        </Section>

        <Section title="DATE RANGE">
          <View style={styles.row}>
            <DateField label="FROM" date={from} on={active === 'from'} onPress={() => setActive('from')} />
            <View style={styles.gap} />
            <DateField label="TO" date={to} on={active === 'to'} onPress={() => setActive('to')} />
          </View>
          <CalendarPicker
            value={active === 'from' ? from : to}
            onChange={pick}
            maxDate={today}
            rangeStart={from}
            rangeEnd={to}
          />
          <View style={styles.adjustmentRow}>
            {([
              { label: 'Holidays', count: holidays, setCount: setHolidays },
              { label: 'Half days', count: halfDays, setCount: setHalfDays },
            ]).map(({ label, count, setCount }) => (
              <View key={label} style={styles.field}>
                <Text style={styles.fieldLabel}>{label}</Text>
                <View style={styles.stepper}>
                  <PressableScale accessibilityRole="button" accessibilityLabel={`Remove one: ${label}`} accessibilityState={{ disabled: count === 0 }} disabled={count === 0} onPress={() => setCount((n) => Math.max(0, n - 1))} style={styles.stepButton}>
                    <Feather name="minus" size={16} color={count === 0 ? t.textMuted : t.accent} />
                  </PressableScale>
                  <Text style={styles.stepCount}>{count}</Text>
                  <PressableScale accessibilityRole="button" accessibilityLabel={`Add one: ${label}`} accessibilityState={{ disabled: holidays + halfDays >= days }} disabled={holidays + halfDays >= days} onPress={() => setCount((n) => n + 1)} style={styles.stepButton}>
                    <Feather name="plus" size={16} color={holidays + halfDays >= days ? t.textMuted : t.accent} />
                  </PressableScale>
                </View>
              </View>
            ))}
          </View>
        </Section>

        <Section title="PAYMENT" tinted>
          <Text style={styles.payment}>{payment === null ? '—' : formatRupee(payment)}</Text>
          <Text style={[styles.note, { color: rose }]}>
            {validCounts
              ? `${days} calendar days − ${holidays} holidays − ${halfDays} × 0.5 = ${paidDays} paid ${paidDays === 1 ? 'day' : 'days'}`
              : 'Reduce holidays or half days to fit the selected date range.'}
          </Text>
        </Section>
      </ScrollView>

      <View style={styles.footer}>
        <GradientButton
          title="Generate"
          onPress={() => {
            if (!validCounts) return;
            onGenerate({ who, from, to, paidDays });
            onClose();
          }}
          invertInDark={true}
        />
      </View>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  return StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
    avatar: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    headerText: { flex: 1, gap: 2 },
    eyebrow: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2 },
    title: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 34, color: color ? brand.rose : t.text },
    close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: t.card },
    section: {
      marginTop: 14,
      padding: 16,
      borderRadius: 24,
      gap: 10,
      backgroundColor: t.surface,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.22)',
    },
    sectionTinted: {
      backgroundColor: t.card,
      borderWidth: 1,
      borderColor: color ? brand.purple : t.divider,
      boxShadow: 'none',
    },
    sectionTitle: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.8, color: t.text },
    row: { flexDirection: 'row' },
    gap: { width: 10 },
    adjustmentRow: { flexDirection: 'row', gap: 10 },
    stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    stepButton: { minWidth: 30, height: 44, alignItems: 'center', justifyContent: 'center' },
    stepCount: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    field: { flex: 1, padding: 12, borderRadius: 16, backgroundColor: t.card, borderWidth: 1.5, borderColor: 'transparent' },
    fieldOn: { borderColor: color ? brand.purple : t.accent },
    fieldLabel: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.5, color: t.textMuted },
    fieldValue: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text, marginTop: 3 },
    payment: { fontFamily: fonts.headingBold, fontSize: 34, color: color ? brand.purple : t.text },
    note: { fontFamily: fonts.sans, fontSize: 12 },
    footer: { padding: spacing.md, paddingTop: spacing.sm },
  });
};
