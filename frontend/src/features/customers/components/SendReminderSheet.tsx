import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, View, Text, ScrollView, TextInput, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { sheetContent } from '@/shared/components/SheetParts';
import { PressableScale } from '@/shared/components/PressableScale';
import type { Customer } from '../mock';
import { GradientButton } from '@/shared/components/GradientButton';

type Message = { id: string; label: string; text: string; custom?: boolean };

type Props = {
  visible: boolean;
  customers: Customer[]; // ticked customers, or everyone shown after filters
  onClose: () => void;
  onSend: (list: Customer[], message: string) => void;
};

const TEMPLATES: Message[] = [
  { id: 'upcoming', label: 'Upcoming customers', text: 'Hi [name], this is a reminder from Salonova about your appointment on [date]. See you soon!' },
  { id: 'inactive', label: 'Inactive customers', text: 'Hi [name], we miss you at Salonova! Book your next visit and enjoy a special welcome-back treat.' },
  { id: 'active', label: 'Active customers', text: 'Hi [name], thank you for being a regular at Salonova! Book your next appointment anytime.' },
  { id: 'vip', label: 'VIP customers', text: 'Hi [name], as a VIP guest of Salonova you get priority booking and exclusive offers. Message us to book your slot.' },
  { id: 'new', label: 'New customers', text: 'Hi [name], welcome to Salonova! We would love to see you again. Book your next visit with us.' },
];

// who a message goes to (custom messages go to everyone in the list)
const matches = (m: Message, c: Customer) =>
  m.custom ? true : m.id === 'upcoming' ? !!c.nextAppointment : c.status === m.id;

export function SendReminderSheet({ visible, customers, onClose, onSend }: Props) {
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

  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  const brown = t.mode === 'color' ? brand.purple : t.text;
  const dark = t.mode === 'dark';
  const [custom, setCustom] = useState<Message[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setPicked(null); setAdding(false); setDraft(''); setError('');
  }, [visible]);

  const messages = [...TEMPLATES, ...custom];
  const chosen = messages.find((m) => m.id === picked) ?? null;
  const recipients = chosen ? customers.filter((c) => matches(chosen, c)) : [];

  const addMessage = () => {
    const text = draft.trim();
    if (!text) return setError('Write the message first.');
    const id = `c${Date.now()}`;
    setCustom((p) => [...p, { id, label: 'My message', text, custom: true }]);
    setPicked(id); setDraft(''); setAdding(false); setError('');
  };

  const send = () => {
    if (!chosen) return setError('Select a message to send.');
    if (recipients.length === 0) return setError('No customers match this message.');
    onSend(recipients, chosen.text);
    onClose();
  };

  const sendLabel = chosen ? `Send to ${recipients.length}` : 'Send';

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flexShrink: 1 }}> 
      <View style={styles.header}>
        <View style={styles.flex}>
          <Text style={styles.title}>Send reminder</Text>
          <Text style={[styles.sub, { color: rose }]}>CHOOSE A MESSAGE</Text>
        </View>
        <PressableScale accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
          <Feather name="x" size={22} color={t.text} />
        </PressableScale>
      </View>

      <ScrollView ref={scrollRef} onKeyboardDidShow={revealFocused} style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={sheetContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MESSAGES</Text>

          {messages.map((m) => {
            const on = m.id === picked;
            const n = customers.filter((c) => matches(m, c)).length;
            return (
              <PressableScale
                key={m.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={m.label}
                onPress={() => { setPicked(on ? null : m.id); setError(''); }}
                style={[styles.msg, on && styles.msgOn]}
              >
                <View style={[styles.box, on && styles.boxOn]}>
                  {on && <Feather name="check" size={14} color={dark ? '#000000' : brand.white} />}
                </View>
                <View style={styles.flex}>
                  <View style={styles.msgHead}>
                    <Text style={styles.label}>{m.label}</Text>
                    <Text style={[styles.count, { color: rose }]}>{n} customer{n === 1 ? '' : 's'}</Text>
                  </View>
                  <Text style={styles.text}>{m.text}</Text>
                </View>
              </PressableScale>
            );
          })}

          {adding ? (
            <View style={styles.addBox}>
              <TextInput
                onFocus={focusField}
                onBlur={blurField}
                value={draft}
                onChangeText={(v) => { setDraft(v); setError(''); }}
                placeholder="Write your message. Use [name] for the customer name."
                placeholderTextColor={rose}
                multiline
                style={styles.input}
              />
              <View style={styles.addRow}>
                <PressableScale accessibilityRole="button" onPress={() => { setAdding(false); setDraft(''); }} style={[styles.white, styles.flex]}>
                  <Text style={styles.whiteText}>Cancel</Text>
                </PressableScale>
                <PressableScale accessibilityRole="button" onPress={addMessage} style={[styles.flex, styles.gradWrap]}>
                  <LinearGradient colors={dark ? (['#FFFFFF', '#FFFFFF'] as const) : t.buttonGradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.grad}>
                    <Text style={styles.gradText}>Add message</Text>
                  </LinearGradient>
                </PressableScale>
              </View>
            </View>
          ) : (
            <PressableScale accessibilityRole="button" onPress={() => setAdding(true)} style={styles.white}>
              <Text style={styles.whiteText}>Add reminder</Text>
            </PressableScale>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
  {error !== '' && <Text style={styles.error}>{error}</Text>}
  {dark ? (
  <PressableScale accessibilityRole="button" onPress={send} style={styles.whiteSend}>
    <Text style={styles.whiteSendText}>{sendLabel}</Text>
  </PressableScale>
) : (
  <GradientButton title={sendLabel} onPress={send} />
)}
  <PressableScale accessibilityRole="button" onPress={onClose} style={styles.cancel}>
    <Text style={styles.cancelText}>Cancel</Text>
  </PressableScale>
</View>
      </KeyboardAvoidingView>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const border = color ? brand.purple : t.outline;
  return StyleSheet.create({
    flex: { flex: 1 },
    scroll: { flexShrink: 1 },

    header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xs },
    title: { fontFamily: fonts.heading, fontSize: 34, lineHeight: 42, color: t.text },
    sub: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 1.5, marginTop: 2 },
    close: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: t.card, boxShadow: '0px 6px 14px rgba(107, 74, 58, 0.18)' },

    section: { padding: 16, gap: 10, borderRadius: 24, backgroundColor: t.card, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.18)' },
    sectionTitle: { fontFamily: fonts.sansBold, fontSize: 10, letterSpacing: 1.8, color: t.text, marginBottom: 2 },

    msg: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 14, backgroundColor: t.surface, borderWidth: 1.5, borderColor: 'transparent', boxShadow: '0px 4px 10px rgba(107, 74, 58, 0.16)' },
    msgOn: { borderColor: border },
    msgHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    label: { fontFamily: fonts.sansBold, fontSize: 13, color: t.text },
    count: { fontFamily: fonts.sans, fontSize: 9.5 },
    text: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 16, color: t.text, marginTop: 3 },
    box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: border, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
    boxOn: { backgroundColor: color ? brand.purple : t.accent, borderColor: color ? brand.purple : t.accent },

    addBox: { gap: 10 },
    addRow: { flexDirection: 'row', gap: 10 },
    input: { minHeight: 84, borderRadius: 14, padding: 12, textAlignVertical: 'top', fontFamily: fonts.sans, fontSize: 13, color: t.text, backgroundColor: t.surface, borderWidth: 1, borderColor: border },

   white: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: color ? '#FDF3E7' : t.bg, borderWidth: 1, borderColor: border },
whiteText: { fontFamily: fonts.sansBold, fontSize: 14, color: color ? brand.purple : t.text },
whiteSend: { height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
whiteSendText: { fontFamily: fonts.sansBold, fontSize: 15, color: '#000000' },
gradWrap: { borderRadius: 16, overflow: 'hidden' },
grad: { height: 46, alignItems: 'center', justifyContent: 'center' },
gradText: { fontFamily: fonts.sansBold, fontSize: 13.5, color: t.mode === 'dark' ? '#000000' : t.buttonText },
    sendShadow: { borderRadius: 25, boxShadow: '0px 8px 16px rgba(107, 74, 58, 0.3)' },
    sendGrad: { height: 50, alignItems: 'center', justifyContent: 'center' },

    footer: { padding: spacing.md, paddingTop: spacing.sm, gap: 10 },
cancel: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: color ? '#FDF3E7' : t.bg, borderWidth: 1, borderColor: border },
cancelText: { fontFamily: fonts.sansBold, fontSize: 14, color: color ? brand.purple : t.text },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger },
  });
};
