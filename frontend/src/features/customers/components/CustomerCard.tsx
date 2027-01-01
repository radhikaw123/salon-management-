import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from '@/shared/components/PressableScale';
import { STAFF_NAMES } from '@/features/appointments/mock';
import { STATUS_LABEL, type Customer, type CustomerStatus } from '../mock';

export const initials = (name: string) => name.split(' ').map((word) => word[0]).join('').slice(0, 2).toUpperCase();

const ACCENTS = [brand.rose, brand.purple, brand.logoTo, brand.gold, '#6F8FA0', brand.plumDeep];
export const accentFor = (staff: string) => ACCENTS[Math.max(STAFF_NAMES.indexOf(staff), 0) % ACCENTS.length];

const TAG: Record<CustomerStatus, { bg: string; fg: string }> = {
  vip: { bg: 'rgba(184, 149, 90, 0.22)', fg: '#8A6A1C' },
  active: { bg: 'rgba(62, 142, 107, 0.16)', fg: '#3E8E6B' },
  new: { bg: 'rgba(104, 51, 124, 0.14)', fg: brand.purple },
  inactive: { bg: 'rgba(122, 106, 133, 0.2)', fg: '#7A6A85' },
};

export function StatusTag({ status }: { status: CustomerStatus }) {
  const colors = TAG[status];
  return (
    <View style={[tagStyles.tag, { backgroundColor: colors.bg }]}>
      <Text style={[tagStyles.text, { color: colors.fg }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

const tagStyles = StyleSheet.create({
  tag: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 7 },
  text: { fontFamily: fonts.sansBold, fontSize: 9.5, letterSpacing: 1.2 },
});

type Props = { customer: Customer; onOpen: () => void };
type CardStyles = ReturnType<typeof makeStyles>;

function Cell({ label, value, styles }: { label: string; value: string; styles: CardStyles }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export function CustomerCard({ customer: c, onOpen }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const barColor = t.mode === 'color' ? brand.purple : t.text;

  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={`Open ${c.name}`} onPress={onOpen} style={styles.card}>
      <View style={[styles.bar, { backgroundColor: barColor }]} />
      <View style={styles.body}>
        <View style={styles.top}>
          <LinearGradient
            colors={t.mode === 'dark' ? ['#FFFFFF', '#FFFFFF'] : t.avatarGradient}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{initials(c.name)}</Text>
          </LinearGradient>
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>{c.name}</Text>
            <Text style={styles.phone}>{c.phone}</Text>
          </View>
          <StatusTag status={c.status} />
          <View style={styles.arrow}>
            <Feather name="chevron-right" size={16} color={t.text} />
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.grid}>
          <Cell styles={styles} label="ASSIGNED EMPLOYEE" value={c.staff} />
          <Cell styles={styles} label="NEXT APPOINTMENT" value={c.nextAppointment ?? 'Not booked'} />
          <Cell styles={styles} label="LAST VISIT" value={c.lastVisit ?? '—'} />
          <Cell styles={styles} label="TOTAL VISITS" value={String(c.visits)} />
        </View>
      </View>
    </PressableScale>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      marginTop: 14,
      borderRadius: 22,
      overflow: 'hidden',
      backgroundColor: t.surface,
      boxShadow: '0px 8px 20px rgba(104, 51, 124, 0.14)',
    },
    bar: { width: 5 },
    body: { flex: 1, padding: 14 },
    top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    avatar: { width: 92, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontFamily: fonts.heading, fontSize: 18, color: t.mode === 'dark' ? '#000000' : brand.white },
    info: { flex: 1 },
    name: { fontFamily: fonts.heading, fontSize: 20, color: t.text },
    phone: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted, marginTop: 1 },
    arrow: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: t.accentSoft },
    divider: { height: StyleSheet.hairlineWidth, backgroundColor: t.divider, marginVertical: 12 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 },
    cell: { width: '50%' },
    label: { fontFamily: fonts.sans, fontSize: 9.5, letterSpacing: 1.3, color: t.textMuted },
    value: { fontFamily: fonts.sansBold, fontSize: 13, color: t.text, marginTop: 3 },
  });