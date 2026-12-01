import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, TextInput, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { SheetHeader, SheetSection, sheetContent } from '@/shared/components/SheetParts';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import type { Customer } from '../mock';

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
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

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

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <SheetHeader title="Send reminder" subtitle="CHOOSE A MESSAGE" onClose={onClose} />
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={sheetContent}>
        <SheetSection title="MESSAGES">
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
                  {on && <Feather name="check" size={14} color={brand.white} />}
                </View>
                <View style={styles.flex}>
                  <View style={styles.msgHead}>
                    <Text style={styles.label}>{m.label}</Text>
                    <Text style={styles.count}>{n} customer{n === 1 ? '' : 's'}</Text>
                  </View>
                  <Text style={styles.text}>{m.text}</Text>
                </View>
              </PressableScale>
            );
          })}

          {adding ? (
            <View style={styles.addBox}>
              <TextInput
                value={draft}
                onChangeText={(v) => { setDraft(v); setError(''); }}
                placeholder="Write your message. Use [name] for the customer name."
                placeholderTextColor={t.textMuted}
                multiline
                style={styles.input}
              />
              <View style={styles.addRow}>
                <PressableScale accessibilityRole="button" onPress={() => { setAdding(false); setDraft(''); }} style={[styles.outline, styles.flex]}>
                  <Text style={styles.outlineText}>Cancel</Text>
                </PressableScale>
                <View style={styles.flex}>
                  <GradientButton compact title="Add message" onPress={addMessage} />
                </View>
              </View>
            </View>
          ) : (
            <PressableScale accessibilityRole="button" onPress={() => setAdding(true)} style={styles.outline}>
              <Text style={styles.outlineText}>+ Add new message</Text>
            </PressableScale>
          )}
        </SheetSection>
      </ScrollView>

      <View style={styles.footer}>
        {error !== '' && <Text style={styles.error}>{error}</Text>}
        <GradientButton
          title={chosen ? `Send to ${recipients.length} customer${recipients.length === 1 ? '' : 's'}` : 'Send'}
          onPress={send}
        />
        <PressableScale accessibilityRole="button" onPress={onClose} style={styles.outline}>
          <Text style={styles.outlineText}>Cancel</Text>
        </PressableScale>
      </View>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    scroll: { flexShrink: 1 },
    msg: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 16, borderWidth: 1.5, borderColor: t.divider, marginBottom: 10 },
    msgOn: { borderColor: t.accent },
    msgHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    label: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    count: { fontFamily: fonts.sansMedium, fontSize: 11, color: t.accent },
    text: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, color: t.textMuted, marginTop: 4 },
    box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: t.outline, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
    boxOn: { backgroundColor: brand.purple, borderColor: brand.purple },
    addBox: { gap: 10 },
    addRow: { flexDirection: 'row', gap: 10 },
    input: { minHeight: 84, borderRadius: 14, padding: 12, textAlignVertical: 'top', fontFamily: fonts.sans, fontSize: 14, color: t.text, backgroundColor: t.bg, borderWidth: 1, borderColor: t.divider },
    footer: { padding: spacing.md, paddingTop: spacing.sm, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    outline: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1.5, borderColor: t.outline },
    outlineText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger },
  });