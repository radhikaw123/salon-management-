import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { SheetHeader, sheetContent } from '@/shared/components/SheetParts';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import { STAFF } from '@/features/appointments/mock';
import { formatRupees } from '@/features/staff/format';
import { StatusTag, accentFor, initials } from './CustomerCard';
import type { Customer } from '../mock';

type Props = {
  customer: Customer | null;
  onClose: () => void;
  onBook: (c: Customer) => void;
  onBill: (c: Customer) => void;
  onEdit: (c: Customer) => void;
  onRemind: (c: Customer) => void;
};

export function CustomerProfileSheet({ customer: c, onClose, onBook, onBill, onEdit, onRemind }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  const Row = ({ label, value }: { label: string; value: string }) => (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
  const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );

  const role = c ? STAFF.find((s) => s.name === c.staff)?.role ?? '' : '';
  const outstanding = c ? c.invoices.filter((i) => !i.paid).reduce((s, i) => s + i.amount, 0) : 0;

  return (
    <BottomSheet visible={!!c} onClose={onClose}>
      {c && (
        <>
          <SheetHeader title={c.name} subtitle="CUSTOMER PROFILE" onClose={onClose} />
          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={sheetContent}>
            <View style={styles.hero}>
              <View style={[styles.avatar, { backgroundColor: accentFor(c.staff) }]}>
                <Text style={styles.avatarText}>{initials(c.name)}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.heroPhone}>{c.phone}</Text>
                <Text style={styles.heroMail}>{c.email}</Text>
              </View>
              <StatusTag status={c.status} />
            </View>

            <Card title="PERSONAL INFORMATION">
              <Row label="Full name" value={c.name} />
              <Row label="Phone" value={c.phone} />
              <Row label="Email" value={c.email} />
              <Row label="Registered" value={c.registered} />
            </Card>

            <Card title="SERVICE INFORMATION">
              <Row label="Last visit" value={c.lastVisit ?? '—'} />
              <Row label="Total visits" value={String(c.visits)} />
              <Row label="Upcoming" value={c.nextAppointment ?? 'None booked'} />
              <Text style={styles.sub}>PREFERENCES</Text>
              <Text style={styles.text}>{c.preferences || '—'}</Text>
              <Text style={styles.sub}>PREVIOUS SERVICES</Text>
              {c.services.length === 0 && <Text style={styles.text}>No completed services yet.</Text>}
              {c.services.map((s, i) => (
                <View key={i} style={styles.row}>
                  <View style={styles.flex}>
                    <Text style={styles.rowValueLeft}>{s.name}</Text>
                    <Text style={styles.rowLabel}>{s.date}</Text>
                  </View>
                  <Text style={styles.rowValue}>{formatRupees(s.price)}</Text>
                </View>
              ))}
            </Card>

            <Card title="EMPLOYEE ALLOCATION">
              <Row label="Assigned staff" value={c.staff} />
              <Row label="Designation" value={role} />
              <Text style={styles.hint}>Appears in {c.staff.split(' ')[0]}’s “My Customers” workspace.</Text>
            </Card>

            <Card title="BILLING INFORMATION">
              {c.invoices.length === 0 && <Text style={styles.text}>No invoices yet.</Text>}
              {c.invoices.map((i) => (
                <View key={i.no} style={styles.row}>
                  <View style={styles.flex}>
                    <Text style={styles.rowValueLeft}>{i.no}</Text>
                    <Text style={styles.rowLabel}>{i.date} · {formatRupees(i.amount)}</Text>
                  </View>
                  <View style={[styles.pay, i.paid ? styles.payOk : styles.payDue]}>
                    <Text style={[styles.payText, i.paid ? styles.payTextOk : styles.payTextDue]}>{i.paid ? 'PAID' : 'DUE'}</Text>
                  </View>
                </View>
              ))}
              <View style={[styles.outstanding, outstanding === 0 && styles.outstandingOk]}>
                <Text style={styles.outLabel}>{outstanding ? 'Outstanding bill amount' : 'Payment status'}</Text>
                <Text style={styles.outValue}>{outstanding ? formatRupees(outstanding) : 'All paid'}</Text>
              </View>
            </Card>

            <Card title="NOTES">
              <Text style={styles.sub}>CUSTOMER PREFERENCES</Text>
              <Text style={styles.text}>{c.preferences || '—'}</Text>
              <Text style={styles.sub}>SPECIAL INSTRUCTIONS</Text>
              <Text style={styles.text}>{c.instructions || '—'}</Text>
              <Text style={styles.sub}>RECEPTIONIST REMARKS</Text>
              <Text style={styles.text}>{c.remarks || '—'}</Text>
            </Card>
          </ScrollView>

          <View style={styles.footer}>
            <GradientButton title="Book Appointment" onPress={() => onBook(c)} />
            <View style={styles.footRow}>
              <PressableScale accessibilityRole="button" onPress={() => onBill(c)} style={[styles.outline, styles.flex]}>
                <Text style={styles.outlineText}>Create New Bill</Text>
              </PressableScale>
              <PressableScale accessibilityRole="button" onPress={() => onRemind(c)} style={[styles.outline, styles.flex]}>
                <Text style={styles.outlineText}>Send Reminder</Text>
              </PressableScale>
            </View>
            <PressableScale accessibilityRole="button" onPress={() => onEdit(c)} style={styles.outline}>
              <Text style={styles.outlineText}>Edit Customer Details</Text>
            </PressableScale>
          </View>
        </>
      )}
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    scroll: { flexShrink: 1 },
    hero: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontFamily: fonts.heading, fontSize: 22, color: brand.white },
    heroPhone: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text },
    heroMail: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted, marginTop: 2 },
    card: { padding: 16, gap: 8, borderRadius: 20, backgroundColor: t.surface, boxShadow: '0px 6px 16px rgba(104, 51, 124, 0.10)' },
    cardTitle: { fontFamily: fonts.sansBold, fontSize: 10.5, letterSpacing: 1.8, color: t.accent },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 4 },
    rowLabel: { fontFamily: fonts.sans, fontSize: 12.5, color: t.textMuted },
    rowValue: { fontFamily: fonts.sansBold, fontSize: 13, color: t.text, textAlign: 'right', flexShrink: 1 },
    rowValueLeft: { fontFamily: fonts.sansBold, fontSize: 13, color: t.text },
    sub: { fontFamily: fonts.sans, fontSize: 9.5, letterSpacing: 1.3, color: t.textMuted, marginTop: 6 },
    text: { fontFamily: fonts.sans, fontSize: 13, color: t.text, lineHeight: 19 },
    hint: { fontFamily: fonts.sans, fontSize: 12, color: t.accent, padding: 10, borderRadius: 12, backgroundColor: t.accentSoft },
    pay: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 7 },
    payOk: { backgroundColor: 'rgba(62, 142, 107, 0.16)' },
    payDue: { backgroundColor: 'rgba(192, 68, 79, 0.16)' },
    payText: { fontFamily: fonts.sansBold, fontSize: 9.5, letterSpacing: 1.2 },
    payTextOk: { color: '#3E8E6B' },
    payTextDue: { color: brand.danger },
    outstanding: { marginTop: 6, padding: 12, borderRadius: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(192, 68, 79, 0.12)' },
    outstandingOk: { backgroundColor: 'rgba(62, 142, 107, 0.14)' },
    outLabel: { fontFamily: fonts.sans, fontSize: 12.5, color: t.text },
    outValue: { fontFamily: fonts.heading, fontSize: 20, color: t.text },
    footer: { padding: spacing.md, paddingTop: spacing.sm, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    footRow: { flexDirection: 'row', gap: 10 },
    outline: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1.5, borderColor: t.outline },
    outlineText: { fontFamily: fonts.sansBold, fontSize: 13.5, color: t.text },
  });
