import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { SheetHeader, sheetContent } from '@/shared/components/SheetParts';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import { Section, FieldInput, ServicePicker, StaffPicker } from './BookingParts';
import { isSlotFree } from '../useAppointments';
import { OPEN_MIN, CLOSE_MIN, STAFF_CATEGORIES, type ServiceItem } from '../catalog';
import type { Appointment } from '../mock';

type Props = {
  visible: boolean;
  items: Appointment[];
  onClose: () => void;
  onSave: (a: Omit<Appointment, 'id'>) => void;
};

// Walk-in: customer arrives now. They join the chosen employee's queue at the earliest free time today.
export function WalkInSheet({ visible, items, onClose, onSave }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [service, setService] = useState<ServiceItem | null>(null);
  const [staff, setStaff] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setName(''); setPhone(''); setCategory(null); setService(null); setStaff(null); setError('');
  }, [visible]);

  const today = useMemo(() => items.filter((a) => a.dayOffset === 0), [items]);

  // minutes a new customer would wait for this employee
  const wait = (n: string) => {
    const mine = today.filter((a) => a.staff === n);
    const serving = mine.find((a) => a.status === 'checked_in');
    const waiting = mine.filter((a) => a.status === 'pending' || a.status === 'confirmed');
    return { waiting: waiting.length, mins: (serving?.durationMin ?? 0) + waiting.reduce((s, a) => s + a.durationMin, 0), serving: !!serving };
  };

  const firstFree = (n: string, duration: number) => {
    for (let m = OPEN_MIN; m + duration <= CLOSE_MIN; m += 15) if (isSlotFree(items, n, 0, m, duration)) return m;
    return null;
  };

  const save = () => {
    if (!name.trim()) return setError('Enter the customer name.');
    if (!service) return setError('Select a service.');
    if (!staff) return setError('Assign an employee.');
    const start = firstFree(staff, service.durationMin);
    if (start === null) return setError('This employee has no free time today. Choose another.');
    onSave({
      dayOffset: 0,
      startMin: start,
      durationMin: service.durationMin,
      customer: name.trim(),
      phone: phone.trim(),
      service: service.name,
      staff,
      price: service.price,
      status: 'confirmed',
      notes: 'Walk-in',
    });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <SheetHeader title="Add walk-in" subtitle="LIVE QUEUE" onClose={onClose} />
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={sheetContent}>
        <Section n={1} title="CUSTOMER DETAILS">
          <FieldInput placeholder="Customer name" value={name} onChangeText={setName} />
          <FieldInput placeholder="Customer phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        </Section>

        <Section n={2} title="SERVICE SELECTION">
          <ServicePicker
            category={category}
            service={service}
            onCategory={(c) => { setCategory(c); setService(null); setStaff(null); }}
            onService={(s) => { setService(s); setStaff(null); }}
          />
        </Section>

        <Section n={3} title="ASSIGN EMPLOYEE">
          <StaffPicker
            category={category}
            serviceChosen={!!service}
            value={staff}
            onPick={setStaff}
            blocked={(n) => !STAFF_CATEGORIES[n]?.includes(category ?? '') || (service ? firstFree(n, service.durationMin) === null : true)}
            info={(n) => {
              const w = wait(n);
              return `${w.serving ? 'Serving' : w.waiting ? 'Waiting' : 'Available'} · ${w.waiting} waiting · est. ${w.mins ? `~${w.mins} min` : 'no wait'}`;
            }}
          />
        </Section>
      </ScrollView>

      <View style={styles.footer}>
        {error !== '' && <Text style={styles.error}>{error}</Text>}
        <GradientButton title="Add to queue" onPress={save} />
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
    footer: { padding: spacing.md, paddingTop: spacing.sm, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    outline: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1.5, borderColor: t.outline },
    outlineText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger },
  });
