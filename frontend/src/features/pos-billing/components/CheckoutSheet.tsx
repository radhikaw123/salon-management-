import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { BottomSheet } from '@/shared/components/BottomSheet';
import {  sheetContent } from '@/shared/components/SheetParts';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { Chip, FieldInput, ServicePicker } from '@/features/appointments/components/BookingParts';
import type { ServiceItem } from '@/features/appointments/catalog';
import { formatRupees } from '@/features/staff/format';
import { PAY_METHODS, type Bill, type Invoice, type PayMethod } from '../mock';
import { savePdf, printInvoice, InvoiceData } from '../invoicePdf';
import { brand, colors, fonts, gradients, spacing, borderRadius, useTheme, type AppTheme } from '@/shared/theme';
type Extra = { name: string; price: number };

type Props = {
  bill: Bill | null;
  onClose: () => void;
  onConfirm: (bill: Bill, method: PayMethod, extras: Extra[], finalAmount: number) => Invoice;
};

const STEPS = ['Customer', 'Services', 'Summary', 'Payment', 'Invoice'];
const TITLES = ['Customer', 'Services', 'Invoice summary', 'Payment', 'Invoice'];
const DISCOUNTS = [0, 5, 10];
const GST = 18;

const dateText = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
function SheetSection({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function SheetRow({ label, value, divider }: { label: string; value: string; divider?: boolean }) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  return (
    <View style={[styles.crow, divider && styles.crowTop]}>
      <Text style={styles.crowLabel}>{label}</Text>
      <Text style={styles.crowValue}>{value}</Text>
    </View>
  );
}
// Checkout popup: customer, services, summary (discount + GST), payment, invoice
export function CheckoutSheet({ bill, onClose, onConfirm }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const onColor = t.mode === 'color' ? brand.white : t.bg;
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [method, setMethod] = useState<PayMethod>('Cash');
  const [extras, setExtras] = useState<ServiceItem[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [picked, setPicked] = useState<ServiceItem | null>(null);
  const [pct, setPct] = useState(0);
  const [received, setReceived] = useState('0');
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [snap, setSnap] = useState<InvoiceData | null>(null);
  const last = useRef<Bill | null>(null);
  if (bill) last.current = bill;
  const shown = bill ?? last.current;

  // the bill leaves the pending list once paid, so the sheet keeps its own open state
  useEffect(() => {
    if (!bill) return;
    setStep(0); setMethod('Cash'); setExtras([]); setCategory(null); setPicked(null);
    setPct(0); setReceived('0'); setInvoice(null); setOpen(true);
  }, [bill]);

  const close = () => { setOpen(false); onClose(); };

  const lines: Extra[] = shown ? [{ name: shown.service, price: shown.amount }, ...extras] : [];
  const subtotal = lines.reduce((n, l) => n + l.price, 0);
  const discount = Math.round((subtotal * pct) / 100);
  const gst = Math.round(((subtotal - discount) * GST) / 100);
  const total = subtotal - discount + gst;

  const paid = Math.min(Number(received.replace(/\D/g, '')) || 0, total);
  const balance = total - paid;
  const status = balance === 0 ? 'PAID' : paid > 0 ? 'PARTIAL' : 'UNPAID';

  const addExtra = () => {
    if (!picked) return;
    setExtras((p) => [...p, picked]);
    setPicked(null);
    setCategory(null);
  };

  const next = () => {
    if (step === 2) setReceived(String(total));
    setStep(step + 1);
  };

    const generate = () => {
    if (!shown) return;
    const inv = onConfirm(shown, method, extras, total);
    setInvoice(inv);
    setSnap({ ...pdfData(), number: inv.number }); // frozen copy, so the bill never changes after payment
  };

    const pdfData = () => ({
    number: invoice?.number ?? '',
    date: dateText(),
    customer: shown?.customer ?? '',
    phone: shown?.phone ?? '',
    staff: shown?.staff ?? '',
    lines, subtotal, pct, discount, gst, total, method, paid, balance, status,
  });

  const outline = (label: string, onPress: () => void, disabled = false, flex = true) => (
    <PressableScale
      accessibilityRole="button"
      onPress={disabled ? () => {} : onPress}
      style={[styles.outline, flex && styles.half, disabled && { opacity: 0.45 }]}
    >
      <Text style={styles.outlineText} numberOfLines={1}>{label}</Text>
    </PressableScale>
  );
  const primary = (title: string, onPress: () => void) =>
  t.mode === 'dark' ? (
    <PressableScale accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={styles.whiteBtn}>
      <Text style={styles.whiteBtnText}>{title}</Text>
    </PressableScale>
  ) : (
    <GradientButton title={title} onPress={onPress} />
  );

  const row = (key: string, label: string, value: string, o: { sub?: string; first?: boolean; big?: boolean } = {}) => (
    <View key={key} style={[styles.ln, !o.first && styles.lnTop]}>
      <View style={styles.flex}>
        <Text style={o.big ? styles.bigLabel : styles.lnLabel}>{label}</Text>
        {!!o.sub && <Text style={styles.sub}>{o.sub}</Text>}
      </View>
      <Text style={o.big ? styles.bigValue : styles.lnValue}>{value}</Text>
    </View>
  );

    const d: InvoiceData = snap ?? { ...pdfData(), number: '' };
  const invoiceCard = shown && (
    <LinearGradient colors={[brand.rose, `${brand.purple}99`, brand.plumDeep]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.invBorder}>
      <View style={styles.inv}>
        <View style={styles.invHead}>
          <LinearGradient colors={[brand.logoFrom, brand.logoTo]} style={styles.logo}>
            <Text style={styles.logoText}>S</Text>
          </LinearGradient>
          <View style={styles.flex}>
            <Text style={styles.brandName}>Salonova</Text>
            <Text style={styles.sub}>Salon & Studio · Nashik, Maharashtra</Text>
          </View>
          <View style={styles.alignEnd}>
            <Text style={styles.taxTitle}>TAX INVOICE</Text>
            <Text style={styles.sub}>{d.number || 'Assigned on generate'}</Text>
            <Text style={styles.sub}>{d.date}</Text>
          </View>
        </View>

        <View style={styles.pair}>
          <View style={styles.flex}>
            <Text style={styles.tiny}>BILLED TO</Text>
            <Text style={styles.lnValue}>{d.customer}</Text>
            {!!d.phone && <Text style={styles.sub}>{d.phone}</Text>}
          </View>
          <View style={styles.flex}>
            <Text style={styles.tiny}>SERVED BY</Text>
            <Text style={styles.lnValue}>{d.staff}</Text>
          </View>
        </View>

        <View style={styles.tHead}>
          <Text style={[styles.tiny, styles.flex]}>SERVICE</Text>
          <Text style={[styles.tiny, styles.cQty]}>QTY</Text>
          <Text style={[styles.tiny, styles.cNum]}>RATE</Text>
          <Text style={[styles.tiny, styles.cNum]}>AMOUNT</Text>
        </View>
        {d.lines.map((l, i) => (
          <View key={`${l.name}${i}`} style={styles.tRow}>
            <Text style={[styles.lnLabel, styles.flex]}>{l.name}</Text>
            <Text style={[styles.lnLabel, styles.cQty]}>1</Text>
            <Text style={[styles.lnLabel, styles.cNum]}>{formatRupees(l.price)}</Text>
            <Text style={[styles.lnLabel, styles.cNum]}>{formatRupees(l.price)}</Text>
          </View>
        ))}

        <View style={{ marginTop: 8 }}>
          {row('s', 'Subtotal', formatRupees(d.subtotal), { first: true })}
          {row('d', `Discount (${d.pct}%)`, `- ${formatRupees(d.discount)}`, { first: true })}
          {row('g', `GST (${GST}%)`, formatRupees(d.gst), { first: true })}
        </View>

        <View style={styles.finalBox}>
          <Text style={styles.lnLabel}>Final payable</Text>
          <Text style={styles.bigValue}>{formatRupees(d.total)}</Text>
        </View>
        {row('r', `Received now · ${d.method}`, formatRupees(d.paid), { first: true })}
        {row('b', 'Balance due', formatRupees(d.balance), { first: true })}
        <View style={styles.ln}>
          <Text style={[styles.lnLabel, styles.flex]}>Payment status</Text>
          <StatusBadge label={d.status} />
        </View>
        <Text style={styles.thanks}>Thank you for choosing Salonova ✿ · Prices as configured by the owner</Text>
      </View>
    </LinearGradient>
  );

  return (
    <BottomSheet visible={open} onClose={close}>
      {shown && (
        <>
          <View style={styles.header}>
  <View style={styles.flex}>
    <Text style={styles.title}>{TITLES[step]}</Text>
    <Text style={styles.subtitle}>CHECKOUT</Text>
  </View>
  <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={styles.close}>
    <Feather name="x" size={22} color={t.mode === 'color' ? brand.purple : t.text} />
  </Pressable>
</View>

          <View style={styles.stepper}>
            {STEPS.map((label, i) => {
              const done = i < step || (i === 4 && !!invoice);
              const active = i === step;
              return (
                <View key={label} style={styles.stepItem}>
                  {i > 0 && <View style={[styles.stepLine, i <= step && styles.stepLineOn]} />}
                  <View style={[styles.dot, (done || active) && styles.dotOn]}>
                    {done ? (
                      <Feather name="check" size={13} color={onColor} />
                    ) : (
                     <Text style={[styles.dotText, active && { color: onColor }]}>{i + 1}</Text>
                    )}
                  </View>
                  <Text style={[styles.stepLabel, active && styles.stepLabelOn]} numberOfLines={1}>{label}</Text>
                </View>
              );
            })}
          </View>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={sheetContent}>
            {step === 0 && (
              <SheetSection title="CUSTOMER DETAILS">
                <SheetRow label="Name" value={shown.customer} />
                <SheetRow divider label="Phone" value={shown.phone || '—'} />
                <SheetRow divider label="Employee" value={shown.staff} />
              </SheetSection>
            )}

            {step === 1 && (
              <>
                <SheetSection title={`${shown.customer.toUpperCase()} · SERVICES`}>
                  <SheetRow label={`${shown.service}  (Completed)`} value={formatRupees(shown.amount)} />
                  {extras.map((e, i) => (
                    <View key={`${e.name}${i}`} style={styles.extraRow}>
                      <Text style={styles.extraName} numberOfLines={1}>{e.name}</Text>
                      <Text style={styles.extraPrice}>{formatRupees(e.price)}</Text>
                      <PressableScale accessibilityRole="button" accessibilityLabel="Remove service" onPress={() => setExtras((p) => p.filter((_, k) => k !== i))}>
                        <Feather name="x" size={16} color={t.textMuted} />
                      </PressableScale>
                    </View>
                  ))}
                </SheetSection>
                <SheetSection title="ADD ADDITIONAL SERVICE">
                  <ServicePicker category={category} service={picked} onCategory={(c) => { setCategory(c); setPicked(null); }} onService={setPicked} />
                  <PressableScale accessibilityRole="button" onPress={addExtra} style={[styles.outline, { marginTop: 12, opacity: picked ? 1 : 0.5 }]}>
                    <Text style={styles.outlineText}>+ Add service</Text>
                  </PressableScale>
                  <Text style={styles.note}>Prices come from the owner's master price list and cannot be edited at the desk.</Text>
                </SheetSection>
              </>
            )}

            {step === 2 && (
              <>
                <SheetSection title="INVOICE SUMMARY">
                  {lines.map((l, i) => row(`${l.name}${i}`, l.name, formatRupees(l.price), { sub: 'Qty 1', first: i === 0 }))}
                  {row('s', 'Subtotal', formatRupees(subtotal))}
                  {row('d', `Discount (${pct}%)`, `- ${formatRupees(discount)}`)}
                  {row('g', `GST (${GST}%)`, formatRupees(gst))}
                  {row('t', 'Final amount', formatRupees(total), { big: true })}
                </SheetSection>
                <SheetSection title="DISCOUNT · AUTHORIZED UP TO 10%">
                  <View style={styles.chips}>
                    {DISCOUNTS.map((d) => (
                      <Chip key={d} label={d === 0 ? 'None' : `${d}%`} on={d === pct} onPress={() => setPct(d)} />
                    ))}
                  </View>
                  <Text style={styles.note}>Tax rate ({GST}% GST) is configured by the owner.</Text>
                </SheetSection>
              </>
            )}

            {step === 3 && (
              <>
                <SheetSection title="PAYMENT METHOD">
                  <View style={styles.chips}>
                    {PAY_METHODS.map((m) => (
                      <Chip key={m} label={m} on={m === method} onPress={() => setMethod(m)} />
                    ))}
                  </View>
                </SheetSection>
                <SheetSection title="PAYMENT DETAILS">
                  {row('i', 'Invoice total', formatRupees(total), { first: true })}
                  {row('p', 'Total payable', formatRupees(total), { big: true })}
                  <Text style={[styles.note, { marginTop: 4 }]}>Amount received</Text>
                  <FieldInput
                    placeholder="Amount received"
                    value={received}
                    onChangeText={(v: string) => setReceived(v.replace(/\D/g, ''))}
                    keyboardType="number-pad"
                  />
                  <View style={[styles.chips, { marginTop: 10 }]}>
                    <Chip label="Full amount" on={paid === total} onPress={() => setReceived(String(total))} />
                    <Chip label="Half" on={paid === Math.round(total / 2) && total > 0} onPress={() => setReceived(String(Math.round(total / 2)))} />
                    <Chip label="Nothing yet" on={paid === 0} onPress={() => setReceived('0')} />
                  </View>
                  {row('b', 'Balance due', formatRupees(balance))}
                  <View style={[styles.ln, styles.lnTop]}>
                    <Text style={[styles.lnLabel, styles.flex]}>Payment status</Text>
                    <StatusBadge label={status} />
                  </View>
                </SheetSection>
              </>
            )}

            {step === 4 && (
              <>
                {invoice && (
                  <View style={styles.banner}>
                    <Text style={styles.bannerTitle}>✓ Invoice {invoice.number} generated</Text>
                    <Text style={styles.sub}>Saved · payment recorded · owner records updated</Text>
                  </View>
                )}
                {invoiceCard}
              </>
            )}
          </ScrollView>

          <View style={styles.footer}>
            {step === 4 && invoice ? (
              <>
                {primary('Done', close)}
                <View style={styles.btnRow}>
                  {outline('Download', () => savePdf(snap ?? d))}
                  {outline('Share', () => savePdf(snap ?? d))}
                  {outline('Print', () => printInvoice(snap ?? d))}
                </View>
              </>
            ) : step === 4 ? (
              <>
                {primary('Generate Bill', generate)}
                <View style={styles.btnRow}>
                  {outline('Back', () => setStep(3))}
                  {outline('Download / Share / Print', () => {}, true)}
                </View>
              </>
            ) : (
              <View style={styles.btnRow}>
                {outline(step === 0 ? 'Cancel' : 'Back', step === 0 ? close : () => setStep(step - 1))}
                <View style={styles.half}>
                  {primary(step === 3 ? 'Review invoice' : 'Continue', next)}
                </View>
              </View>
            )}
          </View>
        </>
      )}
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    half: { flex: 1 },
    alignEnd: { alignItems: 'flex-end' },
    scroll: { flexShrink: 1 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    stepper: { flexDirection: 'row', paddingHorizontal: spacing.lg, paddingTop: 6, paddingBottom: 14 },
    stepItem: { flex: 1, alignItems: 'center' },
    stepLine: {
  position: 'absolute',
  top: 12.5,
  left: '-50%',
  right: '50%',
  marginLeft: 17,
  marginRight: 17,
  height: 3,
  backgroundColor: t.card,
},
stepLineOn: { backgroundColor: t.mode === 'color' ? brand.purple : t.text },
dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: t.card },
dotOn: { backgroundColor: t.mode === 'color' ? brand.purple : t.text },
dotText: { fontFamily: fonts.sans, fontSize: 13, color: t.text },
stepLabel: { fontFamily: fonts.sans, fontSize: 11, color: t.text, marginTop: 6 },
stepLabelOn: { fontFamily: fonts.sansBold, color: t.text },
    extraRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 12 },
    extraName: { flex: 1, fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    extraPrice: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    note: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted, marginTop: 10 },
    sub: { fontFamily: fonts.sans, fontSize: 11, color: t.textMuted, marginTop: 1 },
    tiny: { fontFamily: fonts.sans, fontSize: 9.5, letterSpacing: 1, color: t.textMuted },

    ln: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
    lnTop: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    lnLabel: { fontFamily: fonts.sans, fontSize: 13, color: t.text },
    lnValue: { fontFamily: fonts.sansBold, fontSize: 13, color: t.text },
    bigLabel: { fontFamily: fonts.sans, fontSize: 15, color: t.text },
    bigValue: { fontFamily: fonts.heading, fontSize: 24, color: t.text },

    invBorder: { borderRadius: 22, padding: 10 },
    inv: { backgroundColor: t.surface, borderRadius: 14, padding: 14 },
    invHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: brand.plumDeep },
    logo: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    logoText: { fontFamily: fonts.heading, fontSize: 18, color: brand.white },
    brandName: { fontFamily: fonts.heading, fontSize: 22, color: t.text },
    taxTitle: { fontFamily: fonts.sansBold, fontSize: 12, color: brand.purple },
    pair: { flexDirection: 'row', gap: 10, paddingVertical: 12 },
    tHead: { flexDirection: 'row', paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.divider },
    tRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
    cQty: { width: 28, textAlign: 'right' },
    cNum: { width: 64, textAlign: 'right' },
    finalBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(182,89,91,0.12)', borderRadius: 12, padding: 12, marginVertical: 8 },
    thanks: { fontFamily: fonts.sans, fontSize: 10, color: t.textMuted, textAlign: 'center', marginTop: 10 },
    banner: { backgroundColor: 'rgba(62,142,107,0.14)', borderRadius: 14, padding: 12, marginBottom: 12 },
    bannerTitle: { fontFamily: fonts.sansBold, fontSize: 14, color: colors.success },

    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md, gap: 10 },
    btnRow: { flexDirection: 'row', gap: 10 },
    outline: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1, borderColor: t.mode === 'color' ? brand.purple : t.outline, backgroundColor: t.mode === 'color' ? '#FDF3E7' : t.bg, paddingHorizontal: 6 },
    outlineText: { fontFamily: fonts.sansBold, fontSize: 13, color: t.mode === 'color' ? brand.purple : t.text },
    whiteBtn: { height: 52, borderRadius: borderRadius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', boxShadow: '0px 8px 18px rgba(104, 51, 124, 0.3)' },
whiteBtnText: { fontFamily: fonts.sansBold, fontSize: 15, color: '#000000' },
    header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
title: { fontFamily: fonts.heading, fontSize: 34, color: t.text },
subtitle: { fontFamily: fonts.sans, fontSize: 12, color: t.mode === 'color' ? '#B76E79' : t.text, marginTop: 6 },
close: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: t.card, boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.18)' },
card: { padding: 20, borderRadius: 28, backgroundColor: t.surface, marginBottom: 12, boxShadow: '0px 10px 24px rgba(107, 74, 58, 0.22)' },
cardTitle: { fontFamily: fonts.sans, fontSize: 10.5, letterSpacing: 2.5, color: t.text, marginBottom: 6 },
crow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
crowTop: { borderTopWidth: 1, borderTopColor: t.mode === 'color' ? brand.cream : t.divider },
crowLabel: { fontFamily: fonts.sans, fontSize: 15, color: t.text },
crowValue: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text, flexShrink: 1, textAlign: 'right', marginLeft: 12 },  
  });