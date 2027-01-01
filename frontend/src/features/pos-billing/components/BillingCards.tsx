import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, borderRadius, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from '@/shared/components/PressableScale';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { GradientButton } from '@/shared/components/GradientButton';
import { formatRupees } from '@/features/staff/format';
import { formatClock } from '@/features/appointments/format';
import type { Bill, Invoice } from '../mock';

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

type CardProps = {
  initials: string;
  name: string;
  sub: string;
  amount: number;
  foot: string;
  badge: string;
  children?: React.ReactNode;
};

// shared layout: avatar, name, price, divider, small status line, optional button
function Card({ initials: ini, name, sub, amount, foot, badge, children }: CardProps) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const dark = t.mode === 'dark';
  return (
    <View style={styles.card}>
      <LinearGradient
        colors={t.buttonGradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.accent}
      />
      <View style={styles.body}>
        <View style={styles.top}>
          <LinearGradient
  colors={dark ? (['#FFFFFF', '#FFFFFF'] as const) : t.avatarGradient}
  start={{ x: 0, y: 0.5 }}
  end={{ x: 1, y: 0.5 }}
  style={styles.avatar}
>
  <Text style={[styles.avatarText, dark && { color: '#000000' }]}>{ini}</Text>
</LinearGradient>
          <View style={styles.mid}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.sub}>{sub}</Text>
          </View>
          <Text style={styles.price}>{formatRupees(amount)}</Text>
        </View>

        <View style={styles.divider} />
        <View style={styles.footRow}>
          <Text style={styles.foot}>{foot}</Text>
          <StatusBadge label={badge} />
        </View>
        {children}
      </View>
    </View>
  );
}

export function BillCard({ bill, onCheckout }: { bill: Bill; onCheckout: () => void }) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  return (
    <Card
      initials={initials(bill.customer)}
      name={bill.customer}
      sub={`${bill.staff} · ${bill.service}`}
      amount={bill.amount}
      foot="Service completed · Not billed"
      badge="UNPAID"
    >
      <View style={{ marginTop: 12 }}>
        {t.mode === 'dark' ? (
          <PressableScale accessibilityRole="button" accessibilityLabel="Checkout" onPress={onCheckout} style={styles.whiteBtn}>
            <Text style={styles.whiteBtnText}>Checkout</Text>
          </PressableScale>
        ) : (
          <GradientButton compact title="Checkout" onPress={onCheckout} />
        )}
      </View>
    </Card>
  );
}
const dayLabel = (n: number) => (n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago`);

export function InvoiceCard({ invoice: i }: { invoice: Invoice }) {
  return (
    <Card
      initials={initials(i.customer)}
      name={i.customer}
      sub={`${i.number} · ${i.service} · ${i.method}`}
      amount={i.amount}
      foot={`${dayLabel(i.daysAgo)} · ${formatClock(i.startMin)}`}
      badge="PAID"
    />
  );
}

const makeStyles = (t: AppTheme) => {
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: t.surface,
      borderRadius: 22,
      overflow: 'hidden',
      marginTop: 12,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)',
    },
    accent: { width: 6 },
    body: { flex: 1, padding: 14 },
    top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 64, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontFamily: fonts.heading, fontSize: 18, color: brand.white },
    mid: { flex: 1 },
    name: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 24, color: t.text },
    sub: { fontFamily: fonts.sans, fontSize: 11, color: rose, marginTop: 2 },
    price: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text },
    divider: { height: 1, backgroundColor: t.mode === 'color' ? brand.cream : t.divider, marginVertical: 10 },
    footRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    foot: { fontFamily: fonts.sans, fontSize: 11, color: rose },
    whiteBtn: { height: 44, borderRadius: borderRadius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
whiteBtnText: { fontFamily: fonts.sansBold, fontSize: 15, color: '#000000' },
  });
};
