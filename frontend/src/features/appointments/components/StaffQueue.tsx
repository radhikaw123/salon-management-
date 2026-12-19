import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { formatClock } from '../format';
import { STAFF_NAMES, type Appointment } from '../mock';

type Props = { appointments: Appointment[] };

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

// One card per employee: how many open bookings and the next start time
export function StaffQueue({ appointments }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  const cards = useMemo(
    () =>
      STAFF_NAMES.map((name) => {
        const open = appointments
          .filter((a) => a.staff === name && a.status !== 'completed' && a.status !== 'cancelled')
          .sort((a, b) => a.startMin - b.startMin);
        return { name, count: open.length, next: open[0]?.startMin };
      }).filter((c) => c.count > 0),
    [appointments],
  );

  if (cards.length === 0) return null;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {cards.map((c) => (
        <View key={c.name} style={styles.card}>
          <LinearGradient
            colors={t.mode === 'dark' ? ['#FFFFFF', '#FFFFFF'] : t.avatarGradient}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{initials(c.name)}</Text>
          </LinearGradient>
          <Text style={styles.name} numberOfLines={1}>{c.name.split(' ')[0]}</Text>
          <Text style={styles.meta}>{c.count} booked · next</Text>
          <Text style={styles.time}>{c.next !== undefined ? formatClock(c.next) : ''}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const makeStyles = (t: AppTheme) => {
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  return StyleSheet.create({
    row: { gap: 12, paddingVertical: 6, paddingHorizontal: 2 },
    card: {
      width: 90,
      padding: 8,
      borderRadius: 22,
      alignItems: 'center',
      gap: 2,
      backgroundColor: t.surface,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.22)',
    },
    avatar: { width: 68, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
    avatarText: { fontFamily: fonts.heading, fontSize: 18, color: t.mode === 'dark' ? '#000000' : brand.white },
    name: { fontFamily: fonts.heading, fontSize: 16, color: t.text },
    meta: { fontFamily: fonts.sans, fontSize: 10, color: rose },
    time: { fontFamily: fonts.sansMedium, fontSize: 11, color: t.text },
  });
};
