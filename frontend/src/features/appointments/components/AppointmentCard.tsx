import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { PressableScale } from '@/shared/components/PressableScale';
import { formatRupees } from '@/features/staff/format';
import { formatClock, formatLength } from '../format';
import type { Appointment, AppointmentStatus } from '../mock';

export type CardAction = 'confirm' | 'check_in' | 'complete' | 'cancel';

type Props = { appointment: Appointment; onAction: (action: CardAction, a: Appointment) => void };

const BADGE: Record<AppointmentStatus, string> = {
  pending: 'PENDING',
  confirmed: 'CONFIRMED',
  checked_in: 'CHECKED IN',
  completed: 'COMPLETED',
  cancelled: 'CANCELLED',
};

// main button per status: Confirm -> Check in -> Complete
const PRIMARY: Partial<Record<AppointmentStatus, { label: string; action: CardAction }>> = {
  pending: { label: 'Confirm', action: 'confirm' },
  confirmed: { label: 'Check in', action: 'check_in' },
  checked_in: { label: 'Complete', action: 'complete' },
};

export function AppointmentCard({ appointment: a, onAction }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const primary = PRIMARY[a.status];
  const [clock, meridiem] = formatClock(a.startMin).split(' ');

  return (
    <View style={[styles.card, a.status === 'cancelled' && styles.dim]}>
      <LinearGradient
        colors={t.buttonGradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.accent}
      />
      <View style={styles.body}>
        <View style={styles.timeCol}>
          <Text style={styles.time}>
            {clock} <Text style={styles.ampm}>{meridiem}</Text>
          </Text>
          <Text style={styles.length}>{formatLength(a.durationMin)}</Text>
        </View>

        <View style={styles.mid}>
          <StatusBadge label={BADGE[a.status]} />
          <Text style={styles.name} numberOfLines={1}>{a.customer}</Text>
          <Text style={styles.sub} numberOfLines={1}>{a.service} · {a.staff}</Text>

          {primary && (
            <View style={styles.actions}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={`${primary.label} ${a.customer}`}
                onPress={() => onAction(primary.action, a)}
                style={styles.pillWrap}
              >
                <LinearGradient
  colors={t.mode === 'dark' ? ['#FFFFFF', '#FFFFFF'] : t.buttonGradient}
  start={{ x: 0, y: 0.5 }}
  end={{ x: 1, y: 0.5 }}
  style={styles.pill}
>
  <Text style={[styles.pillText, t.mode === 'dark' && styles.completeTextDark]}>
    {primary.label}
  </Text>
</LinearGradient>
                  
              </PressableScale>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={`Cancel ${a.customer}`}
                onPress={() => onAction('cancel', a)}
                style={[styles.pill, styles.pillOutline]}
              >
                <Text style={styles.outlineText}>Cancel</Text>
              </PressableScale>
            </View>
          )}
        </View>

        <Text style={styles.price}>{formatRupees(a.price)}</Text>
      </View>
    </View>
  );
}

const makeStyles = (t: AppTheme) => {
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  const border = t.mode === 'color' ? brand.purple : t.outline;
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: t.surface,
      borderRadius: 22,
      overflow: 'hidden',
      marginTop: 12,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)',
    },
    dim: { opacity: 0.6 },
    accent: { width: 6 },
    body: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12 },
    timeCol: { width: 74 },
    time: { fontFamily: fonts.sansBold, fontSize: 13, color: rose },
    ampm: { fontFamily: fonts.sansBold, fontSize: 9, color: rose },
    length: { fontFamily: fonts.sans, fontSize: 11, color: rose, marginTop: 2 },
    mid: { flex: 1, gap: 2 },
    name: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 24, color: t.text },
    sub: { fontFamily: fonts.sans, fontSize: 11, color: rose },
    price: { fontFamily: fonts.heading, fontSize: 16, color: t.text },
    actions: { flexDirection: 'row', gap: 8, marginTop: 6 },
    pillWrap: { borderRadius: 15, overflow: 'hidden' },
    pill: { height: 30, paddingHorizontal: 14, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
    pillText: { fontFamily: fonts.sansMedium, fontSize: 11, color: t.buttonText },
    completeTextDark: { color: '#000000' },
   pillOutline: {
  borderWidth: 1,
  borderColor: t.mode === 'color' ? brand.purple : t.outline,
  backgroundColor: t.mode === 'color' ? '#FDF3E7' : t.bg,
},
outlineText: { fontFamily: fonts.sansMedium, fontSize: 11, color: t.mode === 'color' ? brand.purple : t.text },
  });
};
