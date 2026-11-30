import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { SheetHeader, sheetContent } from '@/shared/components/SheetParts';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import { Section, Chip, FieldInput } from '@/features/appointments/components/BookingParts';
import { STAFF } from '@/features/appointments/mock';
import { MONTH_SHORT } from '@/features/staff/format';
import { STATUS_LABEL, type Customer, type CustomerStatus } from '../mock';

type Props = {
  visible: boolean;
  customer: Customer | null; // null = add a new customer
  all: Customer[];
  onClose: () => void;
  onSave: (data: Omit<Customer, 'id'>, id?: string) => void;
};

const STATUSES: CustomerStatus[] = ['new', 'active', 'vip', 'inactive'];
const digits = (s: string) => s.replace(/\D/g, '');

// Add / edit a customer. The assigned employee decides whose "My Customers" list shows them.
export function CustomerFormSheet({ visible, customer, all, onClose, onSave }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [staff, setStaff] = useState(STAFF[0].name);
  const [status, setStatus] = useState<CustomerStatus>('new');
  const [prefs, setPrefs] = useState('');
  const [instr, setInstr] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setName(customer?.name ?? '');
    setPhone(customer?.phone ?? '');
    setEmail(customer?.email ?? '');
    setStaff(customer?.staff ?? STAFF[0].name);
    setStatus(customer?.status ?? 'new');
    setPrefs(customer?.preferences ?? '');
    setInstr(customer?.instructions ?? '');
    setRemarks(customer?.remarks ?? '');
    setError('');
  }, [visible, customer]);

  const save = () => {
    if (!name.trim()) return setError('Enter the customer’s full name.');
    if (digits(phone).length < 8) return setError('Enter a valid phone number.');
    if (all.some((c) => c.id !== customer?.id && digits(c.phone) === digits(phone))) {
      return setError('This phone number already exists in the customer database.');
    }
    const d = new Date();
    onSave(
      {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        staff,
        status,
        preferences: prefs.trim(),
        instructions: instr.trim(),
        remarks: remarks.trim(),
        registered: customer?.registered ?? `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`,
        lastVisit: customer?.lastVisit ?? null,
        lastVisitDaysAgo: customer?.lastVisitDaysAgo ?? null,
        visits: customer?.visits ?? 0,
        nextAppointment: customer?.nextAppointment ?? null,
        services: customer?.services ?? [],
        invoices: customer?.invoices ?? [],
      },
      customer?.id,
    );
    onClose();
  };

  const role = STAFF.find((s) => s.name === staff)?.role;

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <SheetHeader title={customer ? 'Edit customer' : 'Add customer'} subtitle="SHARED CUSTOMER DATABASE" onClose={onClose} />
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={sheetContent}>
        <Section n={1} title="PERSONAL INFORMATION">
          <FieldInput placeholder="Full name" value={name} onChangeText={setName} />
          <FieldInput placeholder="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <FieldInput placeholder="Email address (optional)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        </Section>

        <Section n={2} title="ALLOCATION & STATUS">
          <Text style={styles.label}>ASSIGNED EMPLOYEE</Text>
          <View style={styles.wrap}>
            {STAFF.map((s) => (
              <Chip key={s.name} label={s.name} on={s.name === staff} onPress={() => setStaff(s.name)} />
            ))}
          </View>
          <Text style={styles.hint}>{role} · shows in {staff.split(' ')[0]}’s “My Customers”</Text>
          <Text style={styles.label}>STATUS</Text>
          <View style={styles.wrap}>
            {STATUSES.map((s) => (
              <Chip key={s} label={STATUS_LABEL[s]} on={s === status} onPress={() => setStatus(s)} />
            ))}
          </View>
        </Section>

        <Section n={3} title="NOTES">
          <FieldInput multiline placeholder="Customer preferences" value={prefs} onChangeText={setPrefs} />
          <FieldInput multiline placeholder="Special instructions" value={instr} onChangeText={setInstr} />
          <FieldInput multiline placeholder="Receptionist remarks" value={remarks} onChangeText={setRemarks} />
        </Section>
      </ScrollView>

      <View style={styles.footer}>
        {error !== '' && <Text style={styles.error}>{error}</Text>}
        <GradientButton title={customer ? 'Save changes' : 'Add customer'} onPress={save} />
        <PressableScale accessibilityRole="button" onPress={onClose} style={styles.outline}>
          <Text style={styles.outlineText}>Cancel</Text>
        </PressableScale>
      </View>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    scroll: { flexShrink: 1 },
    label: { fontFamily: fonts.sans, fontSize: 10.5, letterSpacing: 1.5, color: t.textMuted },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    hint: { fontFamily: fonts.sans, fontSize: 12, color: t.accent },
    footer: { padding: spacing.md, paddingTop: spacing.sm, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    outline: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1.5, borderColor: t.outline },
    outlineText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger },
  });
