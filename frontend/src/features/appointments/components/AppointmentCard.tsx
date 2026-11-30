import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { GradientButton } from '@/shared/components/GradientButton';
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

  return (
    <View style={[styles.card, a.status === 'cancelled' && styles.dim]}>
      <View style={styles.accent} />
      <View style={styles.body}>
        <View style={styles.top}>
          <View style={styles.timeCol}>
            <Text style={styles.time}>{formatClock(a.startMin)}</Text>
            <Text style={styles.length}>{formatLength(a.durationMin)}</Text>
          </View>
          <View style={styles.mid}>
            <StatusBadge label={BADGE[a.status]} />
            <Text style={styles.name}>{a.customer}</Text>
            <Text style={styles.sub}>{a.service} · {a.staff}</Text>
          </View>
          <Text style={styles.price}>{formatRupees(a.price)}</Text>
        </View>

        {primary && (
          <View style={styles.actions}>
            <GradientButton
              compact
              title={primary.label}
              onPress={() => onAction(primary.action, a)}
              style={styles.flex}
            />
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Cancel ${a.customer}`}
              onPress={() => onAction('cancel', a)}
              style={[styles.cancel, styles.flex]}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </PressableScale>
          </View>
        )}
      </View>
    </View>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: t.surface,
      borderRadius: 22,
      overflow: 'hidden',
      marginTop: 14,
      boxShadow: '0px 8px 20px rgba(104, 51, 124, 0.14)',
    },
    dim: { opacity: 0.6 },
    accent: { width: 5, backgroundColor: brand.purple },
    body: { flex: 1, padding: 16 },
    top: { flexDirection: 'row', gap: 12 },
    timeCol: { width: 78 },
    time: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text },
    length: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted, marginTop: 2 },
    mid: { flex: 1, gap: 3 },
    name: { fontFamily: fonts.heading, fontSize: 22, color: t.text },
    sub: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted },
    price: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text },
    actions: { flexDirection: 'row', gap: 12, marginTop: 14 },
    flex: { flex: 1 },
    cancel: {
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: t.outline,
    },
    cancelText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
  });
