import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, View, Text, TextInput, ScrollView, StyleSheet, type TextInputProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, spacing, radius, useTheme, type AppTheme } from '@/shared/theme';
import { GradientButton } from '@/shared/components/GradientButton';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { sheetContent } from '@/shared/components/SheetParts';
import { PressableScale } from '@/shared/components/PressableScale';
import {
  STATUS_LABEL,
  type Customer,
  type CustomerStatus,
  type CustomerInput,
} from '../mock';

type Props = {
  visible: boolean;
  customer: Customer | null;
  all: Customer[];
  onClose: () => void;
  onSave: (data: CustomerInput, id?: string) => Promise<void>;
};

type G = readonly [string, string, ...string[]];
type S = ReturnType<typeof makeStyles>;

const STATUSES: CustomerStatus[] = ['new', 'active', 'vip', 'inactive'];
const digits = (s: string) => s.replace(/\D/g, '');

// Defined outside the sheet so the inputs keep focus while typing
const Fill = ({ g }: { g: G }) => (
  <LinearGradient
    colors={g}
    start={{ x: 0, y: 0.5 }}
    end={{ x: 1, y: 0.5 }}
    style={[StyleSheet.absoluteFill, { borderRadius: radius.pill }]}
  />
);

function Section({ s, n, title, children }: { s: S; n: number; title: string; children: React.ReactNode }) {
  return (
    <View style={[s.section, n === 1 && { marginTop: 8 }]}>
      <Text style={s.sectionTitle}>{n}. {title}</Text>
      {children}
    </View>
  );
}

function Chip({ s, g, label, on, onPress }: { s: S; g: G; label: string; on: boolean; onPress: () => void }) {
  return (
    <PressableScale accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[s.chip, on && s.chipOn]}>
      {on && <Fill g={g} />}
      <Text style={[s.chipText, on && s.chipTextOn]}>{label}</Text>
    </PressableScale>
  );
}

function Field({ s, ph, ...props }: TextInputProps & { s: S; ph: string }) {
  return <TextInput placeholderTextColor={ph} style={[s.input, props.multiline && s.inputMulti]} {...props} />;
}

// Add / edit a customer in the shared customer database.
export function CustomerFormSheet({
  visible,
  customer,
  all,
  onClose,
  onSave,
}: Props)  {
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const focused = React.useRef<number | null>(null);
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
  useEffect(() => {
  const subscription = Keyboard.addListener(
    'keyboardDidShow',
    () => {
      if (focused.current !== null) {
        revealFocused();
      }
    }
  );

  return () => subscription.remove();
}, []);
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  const dark = t.mode === 'dark';
  const ph = t.mode === 'color' ? brand.rose : dark ? t.textMuted : '#000000';
  const g = (t.mode === 'color'
    ? ['#C27D88', '#6b4a3a', '#B56B78']
    : dark ? ['#FFFFFF', '#FFFFFF'] : t.buttonGradient) as unknown as G;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
const [saving, setSaving] = useState(false);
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
  setStatus(customer?.status ?? 'new');
  setPrefs(customer?.preferences ?? '');
  setInstr(customer?.instructions ?? '');
  setRemarks(customer?.remarks ?? '');
  setError('');
}, [visible, customer]);

const save = async () => {
  if (!name.trim()) {
    setError('Enter the customer’s full name.');
    return;
  }

  if (digits(phone).length < 8) {
    setError('Enter a valid phone number.');
    return;
  }

  if (
    all.some(
      (c) =>
        c.id !== customer?.id &&
        digits(c.phone) === digits(phone)
    )
  ) {
    setError('This phone number already exists in the customer database.');
    return;
  }

  try {
    setSaving(true);
    setError('');

    await onSave(
      {
  name: name.trim(),
  phone: phone.trim(),
  email: email.trim(),
  status,
  preferences: prefs.trim(),
  instructions: instr.trim(),
  remarks: remarks.trim(),
},
      customer?.id
    );

    onClose();
  } catch (err: any) {
    setError(
      err?.response?.data?.message ||
      err?.message ||
      'Unable to save customer. Please try again.'
    );
  } finally {
    setSaving(false);
  }
};


  

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flexShrink: 1 }}> 
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>{customer ? 'Edit customer' : 'Add customer'}</Text>
          <Text style={s.sub}>SHARED CUSTOMER DATABASE</Text>
        </View>
        <PressableScale accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={s.close}>
          <Feather name="x" size={22} color={t.text} />
        </PressableScale>
      </View>

      <ScrollView ref={scrollRef} style={s.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={sheetContent}>
        <Section s={s} n={1} title="PERSONAL INFORMATION">
          <Field s={s} ph={ph} onFocus={focusField} onBlur={blurField} placeholder="Full name" value={name} onChangeText={setName} />
          <Field s={s} ph={ph} onFocus={focusField} onBlur={blurField} placeholder="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <Field s={s} ph={ph} onFocus={focusField} onBlur={blurField} placeholder="Email address (optional)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        </Section>

        <Section s={s} n={2} title="STATUS">
  <View style={s.wrap}>
    {STATUSES.map((st) => (
      <Chip
        key={st}
        s={s}
        g={g}
        label={STATUS_LABEL[st]}
        on={st === status}
        onPress={() => setStatus(st)}
      />
    ))}
  </View>
</Section>

        <Section s={s} n={3} title="NOTES">
          <Field s={s} ph={ph} onFocus={focusField} onBlur={blurField} multiline placeholder="Customer preferences" value={prefs} onChangeText={setPrefs} />
          <Field s={s} ph={ph} onFocus={focusField} onBlur={blurField} multiline placeholder="Special instructions" value={instr} onChangeText={setInstr} />
          <Field s={s} ph={ph} onFocus={focusField} onBlur={blurField} multiline placeholder="Receptionist remarks" value={remarks} onChangeText={setRemarks} />
        </Section>
      </ScrollView>

      <View style={s.footer}>
        {error !== '' && <Text style={s.error}>{error}</Text>}
        {dark ? (
<PressableScale
  accessibilityRole="button"
  disabled={saving}
  onPress={save}
  style={s.whiteBtn}
>
  <Text style={s.whiteBtnText}>
    {saving ? 'Saving...' : customer ? 'Save changes' : 'Add customer'}
  </Text>
</PressableScale>
) : (
  <GradientButton
  title={saving ? 'Saving...' : customer ? 'Save changes' : 'Add customer'}
  onPress={save}
/>
)}
        <PressableScale accessibilityRole="button" onPress={onClose} style={s.outline}>
          <Text style={s.outlineText}>Cancel</Text>
        </PressableScale>
      </View>
      </KeyboardAvoidingView>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const light = t.mode === 'light';
  const rose = color ? brand.rose : t.textMuted;
  const border = color ? brand.purple : t.outline;
  const onGrad = t.mode === 'dark' ? '#000000' : '#FFFFFF';
  return StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: 4 },
    title: { fontFamily: fonts.heading, fontSize: 34, lineHeight: 42, color: t.text },
    sub: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 1, color: rose, marginTop: 2 },
    close: {
  width: 42,
  height: 42,
  borderRadius: 21,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: light ? t.accentSoft : t.card,
  boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.18)',
},

    scroll: { flexShrink: 1 },
    section: { marginTop: 14, padding: 16, gap: 10, borderRadius: 24, backgroundColor: t.card, boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.14)' },
    sectionTitle: { fontFamily: fonts.sansBold, fontSize: 10, letterSpacing: 1.5, color: t.text },
    label: { fontFamily: fonts.sansBold, fontSize: 10, letterSpacing: 1.5, color: t.text, marginTop: 4 },
    hint: { fontFamily: fonts.sans, fontSize: 12, color: t.text },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

    chip: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: radius.pill, backgroundColor: 'transparent', borderWidth: 1, borderColor: border, overflow: 'hidden' },
    chipOn: {
  borderWidth: 0,
  paddingHorizontal: 17,
  paddingVertical: 12,
  backgroundColor: t.mode === 'dark' ? '#FFFFFF' : 'transparent',
},
    chipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: rose },
    chipTextOn: { fontFamily: fonts.sansBold, color: onGrad },

    input: {
      backgroundColor: t.surface, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14,
      fontFamily: fonts.sans, fontSize: 13, color: t.text,
      borderWidth: StyleSheet.hairlineWidth, borderColor: color ? 'transparent' : t.divider,
    },
    inputMulti: { minHeight: 72, textAlignVertical: 'top' },

    footer: { padding: spacing.md, paddingTop: spacing.sm, gap: 10 },
    outline: {
  height: 46,
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 16,
  borderWidth: 1,
  borderColor: border,
  backgroundColor: color ? '#FDF3E7' : t.bg,
},
outlineText: { fontFamily: fonts.sansBold, fontSize: 14, color: color ? brand.purple : t.text },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger },
    whiteBtn: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: '#FFFFFF' },
whiteBtnText: { fontFamily: fonts.sansBold, fontSize: 13.5, color: '#000000' },
  });
};
