import React, { useMemo } from 'react';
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

  const free = rows.filter((r) => r.state !== 'serving').length;

  return (
    <>
      <FadeInView delay={0} style={styles.statRow}>
        <GradientCard style={styles.flex}>
          <Text style={styles.heroLabel}>WAITING CUSTOMERS</Text>
          <Text style={styles.heroValue}>{countWaiting(appointments)}</Text>
        </GradientCard>
        <View style={[styles.statCard, styles.flex]}>
          <Text style={styles.label}>STAFF AVAILABLE</Text>
          <Text style={styles.bigValue}>
            {free}
            <Text style={styles.ofTotal}> / {rows.length}</Text>
          </Text>
        </View>
      </FadeInView>

      <View style={styles.liveRow}>
        <View style={styles.dot} />
        <Text style={styles.liveText}>Live · updates as appointments change</Text>
      </View>

      {rows.map((r, i) => (
        <FadeInView key={r.name} delay={80 + i * 60}>
          <View style={styles.card}>
            <View style={styles.accent} />
            <View style={styles.body}>
              <View style={styles.head}>
                <LinearGradient
                  colors={[brand.logoTo, brand.purple]}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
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
                <View style={styles.wide}>
                  <Text style={styles.label}>NOW SERVING</Text>
                  <Text style={styles.value}>{r.serving ? r.serving.customer : '—'}</Text>
                  {r.serving && <Text style={styles.sub}>{r.serving.service}</Text>}
                </View>
                <View style={styles.narrow}>
                  <Text style={styles.label}>WAITING</Text>
                  <Text style={styles.value}>{r.waiting}</Text>
                </View>
                <View style={styles.narrow}>
                  <Text style={styles.label}>EST. WAIT</Text>
                  <Text style={styles.value}>{r.minutes === null ? 'None' : `~${r.minutes} min`}</Text>
                </View>
              </View>
            </View>
          </View>
        </FadeInView>
      ))}
    </>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    statRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
    heroLabel: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.5, color: 'rgba(255,255,255,0.85)' },
    heroValue: { fontFamily: fonts.heading, fontSize: 40, color: brand.white, marginTop: 14 },
    statCard: {
      padding: 22,
      borderRadius: 26,
      backgroundColor: t.surface,
      boxShadow: '0px 8px 20px rgba(104, 51, 124, 0.14)',
    },
    label: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.5, color: t.textMuted },
    bigValue: { fontFamily: fonts.heading, fontSize: 40, color: t.text, marginTop: 14 },
    ofTotal: { fontFamily: fonts.sans, fontSize: 16, color: t.textMuted },
    liveRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.md },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: t.accent },
    liveText: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted },
    card: {
      flexDirection: 'row',
      backgroundColor: t.surface,
      borderRadius: 22,
      overflow: 'hidden',
      marginTop: 14,
      boxShadow: '0px 8px 20px rgba(104, 51, 124, 0.14)',
    },
    accent: { width: 5, backgroundColor: brand.purple },
    body: { flex: 1, padding: 16, gap: 14 },
    head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontFamily: fonts.heading, fontSize: 17, color: brand.white },
    name: { fontFamily: fonts.heading, fontSize: 22, color: t.text },
    role: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted },
    badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    badgeServing: { backgroundColor: brand.purple },
    badgeWaiting: { backgroundColor: t.accentSoft },
    badgeFree: { borderWidth: 1, borderColor: t.divider },
    badgeText: { fontFamily: fonts.sansBold, fontSize: 10, letterSpacing: 1.2, color: t.textMuted },
    badgeTextServing: { color: brand.white },
    badgeTextWaiting: { color: t.accent },
    stats: { flexDirection: 'row', gap: 10 },
    wide: { flex: 1.5 },
    narrow: { flex: 1 },
    value: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text, marginTop: 4 },
    sub: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted, marginTop: 1 },
  });
