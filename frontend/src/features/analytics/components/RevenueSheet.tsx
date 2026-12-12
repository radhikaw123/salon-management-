import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { sheetContent } from '@/shared/components/SheetParts';
import { PressableScale } from '@/shared/components/PressableScale';
import { GradientButton } from '@/shared/components/GradientButton';
import { formatRupee } from '../../../shared/api/mockData';
import { netRevenue, type RevenueData } from '../revenue';

type Props = {
  visible: boolean;
  data: RevenueData;
  onClose: () => void;
  onSave: (data: RevenueData) => void;
};

type S = ReturnType<typeof makeStyles>;

const num = (s: string) => Number(s.replace(/\D/g, '')) || 0;

// defined outside the sheet so the inputs keep focus while typing
function Section({ s, title, tinted, children }: { s: S; title: string; tinted?: boolean; children: React.ReactNode }) {
  return (
    <View style={[s.section, tinted && s.sectionTinted]}>
      <Text style={s.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ s, label, value, note, divider }: { s: S; label: string; value: string; note?: string; divider?: boolean }) {
  return (
    <View style={[s.row, divider && s.rowDivider]}>
      <View style={s.flex}>
        <Text style={s.rowLabel}>{label}</Text>
        {note ? <Text style={s.rowNote}>{note}</Text> : null}
      </View>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

function EditRow({ s, label, note, text, onChange, hint, divider }: {
  s: S; label: string; note: string; text: string; onChange: (v: string) => void; hint: string; divider?: boolean;
}) {
  return (
    <View style={[s.row, divider && s.rowDivider]}>
      <View style={s.flex}>
        <Text style={s.rowLabel}>{label}</Text>
        <Text style={s.rowNote}>{note}</Text>
      </View>
      <View style={s.inputWrap}>
        <Text style={s.rupee}>₹</Text>
        <TextInput
          value={text}
          onChangeText={(v) => onChange(v.replace(/\D/g, ''))}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={hint}
          style={s.input}
          accessibilityLabel={label}
        />
      </View>
    </View>
  );
}

// Popup for the Gross Revenue tile: the four figures behind it. Retail and refunds can be edited.
export function RevenueSheet({ visible, data, onClose, onSave }: Props) {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  const brown = t.mode === 'color' ? brand.purple : t.text;

  const [retail, setRetail] = useState('');
  const [refunds, setRefunds] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setRetail(String(data.retail));
    setRefunds(String(data.refunds));
    setError('');
  }, [visible, data]);

  const draft: RevenueData = { ...data, retail: num(retail), refunds: num(refunds) };
  const net = netRevenue(draft);

  const save = () => {
    if (net < 0) return setError('Refunds cannot be more than the revenue.');
    onSave(draft);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={s.header}>
        <LinearGradient colors={t.avatarGradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={s.avatar}>
          <Feather name="bar-chart-2" size={28} color={brand.white} />
        </LinearGradient>
        <View style={s.headerText}>
          <Text style={[s.eyebrow, { color: rose }]}>FINANCIAL PULSE</Text>
          <Text style={s.title} numberOfLines={1}>Gross revenue</Text>
          <Text style={[s.sub, { color: rose }]}>Revenue breakdown</Text>
        </View>
        <PressableScale accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={s.close}>
          <Feather name="x" size={20} color={brown} />
        </PressableScale>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={sheetContent}>
        <Section s={s} title="REVENUE">
          <Row s={s} label="Service revenue" note="From billing" value={formatRupee(data.service)} />
          <EditRow s={s} divider label="Retail revenue" note="Editable" text={retail} onChange={setRetail} hint={rose} />
        </Section>

        <Section s={s} title="DEDUCTIONS">
          <Row s={s} label="Discounts" note="From billing" value={`− ${formatRupee(data.discounts)}`} />
          <EditRow s={s} divider label="Refunds" note="Editable" text={refunds} onChange={setRefunds} hint={rose} />
        </Section>

        <Section s={s} title="GROSS REVENUE" tinted>
          <Text style={s.net}>{formatRupee(net)}</Text>
          <Text style={s.note}>Service revenue + Retail revenue − Discounts − Refunds</Text>
          <Text style={s.note}>Retail and refunds update the Gross Revenue tile when you save.</Text>
        </Section>

        {error !== '' && <Text style={s.error}>{error}</Text>}
      </ScrollView>

      <View style={s.footer}>
        <GradientButton title="Save changes" invertInDark onPress={save} />
      </View>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  return StyleSheet.create({
    flex: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
    avatar: { width: 70, height: 72, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    headerText: { flex: 1, gap: 2 },
    eyebrow: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2 },
    title: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 34, color: color ? brand.rose : t.text },
    sub: { fontFamily: fonts.sans, fontSize: 12 },
    close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: t.card },

    section: { marginTop: 14, padding: 16, borderRadius: 24, backgroundColor: t.surface, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.22)' },
    sectionTinted: { backgroundColor: t.card, borderWidth: 1, borderColor: color ? brand.purple : t.divider, boxShadow: 'none' },
    sectionTitle: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.8, color: t.text, marginBottom: 6 },

    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 8 },
    rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color ? brand.cream : t.divider },
    rowLabel: { fontFamily: fonts.sans, fontSize: 15, color: t.text },
    rowNote: { fontFamily: fonts.sans, fontSize: 11, color: color ? brand.rose : t.textMuted, marginTop: 1 },
    rowValue: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text },

    inputWrap: { flexDirection: 'row', alignItems: 'center', width: 140, height: 42, paddingHorizontal: 12, borderRadius: 14, backgroundColor: t.card },
    rupee: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text, marginRight: 4 },
    input: { flex: 1, textAlign: 'right', fontFamily: fonts.sansBold, fontSize: 15, color: t.text, padding: 0 },

    net: { fontFamily: fonts.headingBold, fontSize: 34, color: color ? brand.purple : t.text },
    note: { fontFamily: fonts.sans, fontSize: 12, color: t.text, marginTop: 4 },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger, marginTop: 10 },
    footer: { padding: spacing.md, paddingTop: spacing.sm },
  });
};
