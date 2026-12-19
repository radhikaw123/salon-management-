import React, { useMemo ,useState } from 'react';

import { LoadMoreButton } from '@/shared/components/LoadMoreButton';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { GradientCard } from '@/shared/components/GradientCard';
import { FadeInView } from '@/shared/components/FadeInView';
import { STAFF, type Appointment } from '../mock';

type Props = { appointments: Appointment[] }; // today's appointments

type State = 'serving' | 'waiting' | 'available';

const STATE_LABEL: Record<State, string> = {
  serving: 'SERVING',
  waiting: 'WAITING',
  available: 'AVAILABLE',
};

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

// customers still waiting (pending or confirmed, not yet checked in)
export const countWaiting = (list: Appointment[]) =>
  list.filter((a) => a.status === 'pending' || a.status === 'confirmed').length;

export function LiveQueueView({ appointments }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const PREVIEW = 2;
const [showAll, setShowAll] = useState(false);
  const rows = useMemo(
    () =>
      STAFF.map((s) => {
       
        const mine = appointments.filter((a) => a.staff === s.name);
        const serving = mine.find((a) => a.status === 'checked_in');
        const waiting = mine.filter((a) => a.status === 'pending' || a.status === 'confirmed');
        const minutes = (serving?.durationMin ?? 0) + waiting.reduce((n, a) => n + a.durationMin, 0);
        const state: State = serving ? 'serving' : waiting.length ? 'waiting' : 'available';
        return { ...s, serving, waiting: waiting.length, minutes: waiting.length ? minutes : null, state };
      }),
    [appointments],
  );
const visibleRows = showAll ? rows : rows.slice(0, PREVIEW);
  const free = rows.filter((r) => r.state !== 'serving').length;

  return (
    <>
      <FadeInView delay={0} style={styles.statRow}>
        {t.mode === 'dark' ? (
  <View style={[styles.statCard, styles.flex, { backgroundColor: '#FFFFFF' }]}>
    <Text style={styles.heroLabel}>WAITING{'\n'}CUSTOMERS</Text>
    <Text style={styles.heroValue}>{countWaiting(appointments)}</Text>
  </View>
) : (
  <GradientCard style={styles.flex} contentStyle={styles.heroPad} tone="gradient">
    <Text style={styles.heroLabel}>WAITING{'\n'}CUSTOMERS</Text>
    <Text style={styles.heroValue}>{countWaiting(appointments)}</Text>
  </GradientCard>
)}
        <View style={[styles.statCard, styles.flex]}>
          <Text style={styles.label}>STAFF AVAILABLE</Text>
          <Text style={styles.bigValue}>
            {free}
            <Text style={styles.bigValue}>/{rows.length}</Text>
          </Text>
        </View>
      </FadeInView>

      <View style={styles.liveRow}>
        <View style={styles.dot} />
        <Text style={styles.liveText}>Live · updates as appointments change</Text>
      </View>

      {visibleRows.map((r, i) => (
        <FadeInView key={r.name} delay={80 + i * 60}>
          <View style={styles.card}>
            <View style={styles.accent} />
            <View style={styles.body}>
              <View style={styles.head}>
  <LinearGradient
    colors={t.mode === 'dark' ? ['#FFFFFF', '#FFFFFF'] : t.avatarGradient}
    start={{ x: 0, y: 0.5 }}
    end={{ x: 1, y: 0.5 }}
    style={styles.avatar}
  >
                  <Text style={styles.avatarText}>{initials(r.name)}</Text>
                </LinearGradient>
                <View style={styles.flex}>
                  <Text style={styles.name}>{r.name}</Text>
                  <Text style={styles.role}>{r.role}</Text>
                </View>
                <View
                  style={[
                    styles.badge,
                    r.state === 'serving' && styles.badgeServing,
                    r.state === 'waiting' && styles.badgeWaiting,
                    r.state === 'available' && styles.badgeFree,
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      r.state === 'serving' && styles.badgeTextServing,
                      r.state === 'waiting' && styles.badgeTextWaiting,
                    ]}
                  >
                    {STATE_LABEL[r.state]}
                  </Text>
                </View>
              </View>

              <View style={styles.stats}>
                <View style={styles.colLeft}>
                  <Text style={styles.label}>NOW SERVING</Text>
                  <Text style={styles.value}>{r.serving ? r.serving.customer : '—'}</Text>
                  {r.serving && <Text style={styles.sub}>{r.serving.service}</Text>}
                </View>
                <View style={styles.colMid}>
                  <Text style={styles.label}>WAITING</Text>
                  <Text style={styles.value}>{r.waiting}</Text>
                </View>
                <View style={styles.colRight}>
                  <Text style={styles.label}>EST. WAIT</Text>
                  <Text style={styles.value}>{r.minutes === null ? 'None' : `~${r.minutes} min`}</Text>
                </View>
              </View>
            </View>
          </View>
        </FadeInView>
      ))}
      {rows.length > PREVIEW && (
  <LoadMoreButton
    remaining={rows.length - PREVIEW}
    expanded={showAll}
    onPress={() => setShowAll((v) => !v)}
  />
)}
    </>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const rose = color ? brand.rose : t.textMuted;
  const brown = color ? brand.purple : t.text;
  return StyleSheet.create({
    flex: { flex: 1 },
    statRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    heroPad: { padding: 14, minHeight: 100, justifyContent: 'space-between' },
    heroLabel: {
  fontFamily: fonts.sans,
  fontSize: 9,
  letterSpacing: 1.5,
  color: t.mode === 'dark' ? '#000000' : 'rgba(255,255,255,0.9)',
},
heroValue: {
  fontFamily: fonts.heading,
  fontSize: 28,
  color: t.mode === 'dark' ? '#000000' : brand.white,
},
    statCard: {
      minHeight: 100,
      padding: 14,
      borderRadius: 20,
      justifyContent: 'space-between',
      backgroundColor: t.card,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.2)',
    },
    label: { fontFamily: fonts.sans, fontSize: 8.5, letterSpacing: 1.5, color: rose },
    bigValue: { fontFamily: fonts.heading, fontSize: 28, color: brown },
    liveRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.sm },
    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: brown },
    liveText: { fontFamily: fonts.sans, fontSize: 12, color: t.text },
    card: {
      flexDirection: 'row',
      backgroundColor: t.surface,
      borderRadius: 22,
      overflow: 'hidden',
      marginTop: 12,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.22)',
    },
    accent: { width: 6, backgroundColor: color ? brand.purple : t.text },
    body: { flex: 1, paddingVertical: 14, paddingHorizontal: 14, gap: 12 },
    head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    avatar: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
   avatarText: {
  fontFamily: fonts.heading,
  fontSize: 15,
  color: t.mode === 'dark' ? '#000000' : brand.white,
},
    name: { fontFamily: fonts.heading, fontSize: 19, lineHeight: 23, color: t.text },
    role: { fontFamily: fonts.sans, fontSize: 11, color: rose },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
    badgeServing: { backgroundColor: color ? brand.purple : t.text },
    badgeWaiting: { backgroundColor: t.card },
    badgeFree: { borderWidth: 1, borderColor: t.divider },
    badgeText: { fontFamily: fonts.sansBold, fontSize: 8, letterSpacing: 1.2, color: t.textMuted },
    badgeTextServing: { color: color ? brand.white : t.bg },
    badgeTextWaiting: { color: rose },
    stats: { flexDirection: 'row' },
    colLeft: { flex: 1.4 },
    colMid: { flex: 1 },
    colRight: { flex: 1, alignItems: 'flex-end' },
    value: { fontFamily: fonts.sansBold, fontSize: 11, color: t.text, marginTop: 4 },
    sub: { fontFamily: fonts.sans, fontSize: 10, color: rose, marginTop: 2 },
  });
};
