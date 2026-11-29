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
            colors={[brand.logoTo, brand.purple]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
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

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    row: { gap: 12, paddingVertical: 6, paddingHorizontal: 2 },
    card: {
      width: 124,
      padding: 14,
      borderRadius: 20,
      gap: 2,
      backgroundColor: t.surface,
      boxShadow: '0px 8px 18px rgba(104, 51, 124, 0.14)',
    },
    avatar: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
    avatarText: { fontFamily: fonts.heading, fontSize: 15, color: brand.white },
    name: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text },
    meta: { fontFamily: fonts.sans, fontSize: 11, color: t.textMuted },
    time: { fontFamily: fonts.sansMedium, fontSize: 12, color: t.text },
  });
