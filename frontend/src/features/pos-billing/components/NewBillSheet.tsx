import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { SheetHeader, sheetContent } from '@/shared/components/SheetParts';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import { Section, Chip, FieldInput, ServicePicker } from '@/features/appointments/components/BookingParts';
import type { ServiceItem } from '@/features/appointments/catalog';
import { STAFF_NAMES } from '@/features/appointments/mock';
import type { Bill } from '../mock';

type Props = {
  visible: boolean;
  customers: { name: string; phone: string }[];
  onClose: () => void;
  onSave: (bill: Omit<Bill, 'id'>) => void;
};

// Manual bill for a service that is not in the appointment list
export function NewBillSheet({ visible, customers, onClose, onSave }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [service, setService] = useState<ServiceItem | null>(null);
  const [staff, setStaff] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [chosen, setChosen] = useState(false); // true once a suggestion was tapped

  useEffect(() => {
    if (!visible) return;
    setName(''); setPhone(''); setCategory(null); setService(null); setStaff(null); setError(''); setChosen(false);
  }, [visible]);

  // matching customers while typing the name
  const q = name.trim().toLowerCase();
  const suggestions = !chosen && q
    ? customers.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 5)
    : [];

  const save = () => {
    if (!name.trim()) return setError('Enter the customer name.');
    if (!service) return setError('Select a service.');
    if (!staff) return setError('Select the employee who did the service.');
    onSave({ customer: name.trim(), phone: phone.trim(), service: service.name, staff, amount: service.price });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <SheetHeader title="New bill" subtitle="MANUAL CHECKOUT" onClose={onClose} />
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={sheetContent}>
        <Section n={1} title="CUSTOMER DETAILS">
          <FieldInput
            placeholder="Customer name"
            value={name}
            onChangeText={(v: string) => { setName(v); setChosen(false); }}
          />
          {suggestions.length > 0 && (
            <View style={styles.sugg}>
              {suggestions.map((c, i) => (
                <PressableScale
                  key={`${c.name}${c.phone}`}
                  accessibilityRole="button"
                  onPress={() => { setName(c.name); setPhone(c.phone); setChosen(true); }}
                  style={[styles.suggRow, i > 0 && styles.suggTop]}
                >
                  <Text style={styles.suggName}>{c.name}</Text>
                  <Text style={styles.suggPhone}>{c.phone}</Text>
                </PressableScale>
              ))}
            </View>
          )}
          <FieldInput placeholder="Customer phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        </Section>

        <Section n={2} title="SERVICE">
          <ServicePicker
            category={category}
            service={service}
            onCategory={(c) => { setCategory(c); setService(null); }}
            onService={setService}
          />
        </Section>

        <Section n={3} title="EMPLOYEE">
          <View style={styles.chips}>
            {STAFF_NAMES.map((n) => (
              <Chip key={n} label={n} on={n === staff} onPress={() => setStaff(n)} />
            ))}
          </View>
        </Section>
      </ScrollView>

      <View style={styles.footer}>
        {error !== '' && <Text style={styles.error}>{error}</Text>}
        <GradientButton title="Create bill" onPress={save} />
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
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    footer: { padding: spacing.md, paddingTop: spacing.sm, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    outline: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1.5, borderColor: t.outline },
    outlineText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger },
    sugg: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: t.divider, backgroundColor: t.surface, overflow: 'hidden' },
    suggRow: { paddingHorizontal: 14, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    suggTop: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    suggName: { fontFamily: fonts.sansMedium, fontSize: 14, color: t.text },
    suggPhone: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted },
  });
