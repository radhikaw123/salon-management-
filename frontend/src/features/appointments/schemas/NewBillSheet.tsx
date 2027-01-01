import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { sheetContent } from '@/shared/components/SheetParts';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import { Section, Chip, FieldInput, ServicePicker } from '@/features/appointments/components/BookingParts';
import type { ServiceItem } from '@/features/appointments/catalog';
import { STAFF_NAMES } from '@/features/appointments/mock';
import type { Bill } from '@/features/pos-billing/mock';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (bill: Omit<Bill, 'id'>) => void;
};

// Manual bill for a service that is not in the appointment list
export function NewBillSheet({ visible, onClose, onSave }: Props) {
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

  const save = () => {
    if (!name.trim()) return setError('Enter the customer name.');
    if (!service) return setError('Select a service.');
    if (!staff) return setError('Select the employee who did the service.');
    onSave({ customer: name.trim(), phone: phone.trim(), service: service.name, staff, amount: service.price });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <Text style={styles.title}>New bill</Text>
          <Text style={styles.subtitle}>MANUAL CHECKOUT</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
            <Feather name="x" size={22} color={t.text} />
          </Pressable>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={sheetContent}>
        <Section n={1} title="CUSTOMER DETAILS">
          <FieldInput style={styles.field} placeholder="Customer name" value={name} onChangeText={setName} />
          <FieldInput style={styles.field} placeholder="Customer phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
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

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  return StyleSheet.create({
    flex: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: spacing.lg, paddingTop: spacing.md },
    title: { fontFamily: fonts.heading, fontSize: 32, color: t.text },
    subtitle: { fontFamily: fonts.sans, fontSize: 12, color: t.mode === 'color' ? '#B76E79' : t.text, marginTop: 8 },
   close: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: t.card, boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.18)' },
    scroll: { flexShrink: 1 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    // white / grey boxes so the fields stay visible in light and dark theme
    field: color
      ? {}
      : {
          backgroundColor: t.mode === 'dark' ? 'rgba(255,255,255,0.08)' : '#F3F3F4',
          borderWidth: 1,
          borderColor: t.mode === 'dark' ? 'rgba(255,255,255,0.18)' : t.divider,
        },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md, gap: 12 },
    outline: {
      height: 46,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: color ? brand.purple : t.outline,
      backgroundColor: color ? '#FDF3E7' : t.bg,
    },
    outlineText: { fontFamily: fonts.sansBold, fontSize: 14, color: color ? brand.purple : t.text },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger },
  });
};
