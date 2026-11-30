import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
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
  return (
    <View style={styles.card}>
      <View style={styles.accent} />
      <View style={styles.body}>
        <View style={styles.top}>
          <LinearGradient
            colors={[brand.logoTo, brand.purple]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{ini}</Text>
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
        <GradientButton compact title="Checkout" onPress={onCheckout} />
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
    accent: { width: 5, backgroundColor: brand.purple },
    body: { flex: 1, padding: 16 },
    top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 64, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontFamily: fonts.heading, fontSize: 18, color: brand.white },
    mid: { flex: 1 },
    name: { fontFamily: fonts.heading, fontSize: 21, color: t.text },
    sub: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted, marginTop: 2 },
    price: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text },
    divider: { height: StyleSheet.hairlineWidth, backgroundColor: t.divider, marginVertical: 12 },
    footRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    foot: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted },
  });
