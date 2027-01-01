import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, View, Text, ScrollView, StyleSheet, Pressable, type TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, spacing, borderRadius, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { sheetContent } from '@/shared/components/SheetParts';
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
  const dark = t.mode === 'dark';
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
const focused = useRef<number | null>(null);
const revealFocused = () => {
  if (focused.current !== null) {
    scrollRef.current?.getScrollResponder()?.scrollResponderScrollNativeHandleToKeyboard(focused.current, 16, true);
  }
};
const focusField = (event: Parameters<NonNullable<React.ComponentProps<typeof TextInput>['onFocus']>>[0]) => {
  focused.current = event.nativeEvent.target;
  if (Keyboard.isVisible()) revealFocused();
};
const blurField = () => { focused.current = null; };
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
     <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flexShrink: 1 }}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <Text style={styles.title}>New bill</Text>
          <Text style={styles.subtitle}>MANUAL CHECKOUT</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
          <Feather name="x" size={22} color={t.mode === 'color' ? brand.purple : t.text} />
        </Pressable>
      </View>

      <ScrollView
      ref={scrollRef}
      onKeyboardDidShow={revealFocused}
      style={styles.scroll}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={sheetContent}
    >
        <Section n={1} title="CUSTOMER DETAILS">
          <FieldInput
  style={styles.field}
  placeholder="Customer name"
  value={name}
  onFocus={focusField}
  onBlur={blurField}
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
         <FieldInput
  style={styles.field}
  placeholder="Customer phone number"
  value={phone}
  onFocus={focusField}
  onBlur={blurField}
  onChangeText={setPhone}
  keyboardType="phone-pad"
/>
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
        {dark ? (
  <PressableScale accessibilityRole="button" accessibilityLabel="Create bill" onPress={save} style={styles.whiteBtn}>
    <Text style={styles.whiteBtnText}>Create bill</Text>
  </PressableScale>
) : (
  <GradientButton title="Create bill" onPress={save} />
)}
        <PressableScale accessibilityRole="button" onPress={onClose} style={styles.outline}>
          <Text style={styles.outlineText}>Cancel</Text>
        </PressableScale>
      </View>
      </KeyboardAvoidingView>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const rose = color ? brand.rose : t.textMuted;
  return StyleSheet.create({
    flex: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: spacing.lg, paddingTop: spacing.md },
    title: { fontFamily: fonts.heading, fontSize: 32, color: t.text },
    subtitle: { fontFamily: fonts.sans, fontSize: 12, color: color ? '#B76E79' : t.text, marginTop: 8 },
    close: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.card,
      boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.18)',
    },
    scroll: { flexShrink: 1 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    // visible boxes in light and dark theme (color theme keeps its own look)
    field: color
  ? {}
  : {
      backgroundColor: t.mode === 'dark' ? 'rgba(255,255,255,0.08)' : '#F3F3F4',
      borderWidth: 1,
      borderColor: t.mode === 'dark' ? 'rgba(255,255,255,0.18)' : '#9A9AA2',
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
    sugg: {
  borderRadius: 14,
  backgroundColor: t.surface,
  overflow: 'hidden',
  borderWidth: color ? 0 : 1,
  borderColor: t.mode === 'dark' ? 'rgba(255,255,255,0.18)' : '#9A9AA2',
  boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.18)',
},
    suggRow: { paddingHorizontal: 14, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    suggTop: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    suggName: { fontFamily: fonts.sansMedium, fontSize: 14, color: t.text },
    suggPhone: { fontFamily: fonts.sans, fontSize: 12, color: rose },
    whiteBtn: { height: 52, borderRadius: borderRadius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', boxShadow: '0px 8px 18px rgba(104, 51, 124, 0.3)' },
whiteBtnText: { fontFamily: fonts.sansBold, fontSize: 15, color: '#000000' },
  });
};
