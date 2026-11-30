import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, StatusBar, LayoutAnimation } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, fonts, gradients, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { GradientText } from '@/shared/components/GradientText';
import { GradientCard } from '@/shared/components/GradientCard';
import { WorkspaceHeader } from '@/shared/components/WorkspaceHeader';
import { SegmentedToggle } from '@/shared/components/SegmentedToggle';
import { PressableScale } from '@/shared/components/PressableScale';
import { SearchField } from '@/shared/components/SearchField';
import { FadeInView } from '@/shared/components/FadeInView';
import { LoadMoreButton } from '@/shared/components/LoadMoreButton';
import { StaffAvatar } from '@/features/staff/components/StaffAvatar';
import { formatLongDate, formatRupees } from '@/features/staff/format';
import { receptionist } from '@/features/appointments/mock';
import { BillCard, InvoiceCard } from '../components/BillingCards';
import { CheckoutSheet } from '../components/CheckoutSheet';
import { NewBillSheet } from '../components/NewBillSheet';
import { useBilling } from '../useBilling';

const PREVIEW = 3; // cards shown before "Load more"

type Tab = 'pending' | 'invoices';

const digits = (s: string) => s.replace(/\D/g, '');

function Stat({ label, value, styles }: { label: string; value: string; styles: ReturnType<typeof makeStyles> }) {
  return (
    <View style={[styles.stat, styles.flex]}>
      <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
        {label}
      </Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {value}
      </Text>
    </View>
  );
}

export function ReceptionBillingScreen() {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const insets = useSafeAreaInsets();
  const { bills, invoices, checkout, addBill } = useBilling();

  const [tab, setTab] = useState<Tab>('pending');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [checkoutId, setCheckoutId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const today = useMemo(() => new Date(), []);

  const pending = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qd = digits(query);
    return bills.filter(
      (b) => !q || b.customer.toLowerCase().includes(q) || (qd.length > 0 && digits(b.phone).includes(qd)),
    );
  }, [bills, query]);

  const paid = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qd = digits(query);
    return invoices
      .filter((i) => !q || i.customer.toLowerCase().includes(q) || (qd.length > 0 && digits(i.phone).includes(qd)))
      .sort((a, b) => a.daysAgo - b.daysAgo || b.startMin - a.startMin);
  }, [invoices, query]);

    // unique known customers (by phone) for the New Bill name suggestions
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string }>();
    [...bills, ...invoices].forEach((x) => {
      const key = digits(x.phone) || x.customer.toLowerCase();
      if (!map.has(key)) map.set(key, { name: x.customer, phone: x.phone });
    });
    return [...map.values()];
  }, [bills, invoices]);
  const balanceDue = bills.reduce((n, b) => n + b.amount, 0);
  const collectedToday = invoices.filter((i) => i.daysAgo === 0).reduce((n, i) => n + i.amount, 0);

  // a new search or tab starts again with the short list
  useEffect(() => setShowAll(false), [query, tab]);

  const count = tab === 'pending' ? pending.length : paid.length;
  const shownPending = showAll ? pending : pending.slice(0, PREVIEW);
  const shownPaid = showAll ? paid : paid.slice(0, PREVIEW);
  const selected = bills.find((b) => b.id === checkoutId) ?? null;

  const toggleMore = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowAll((v) => !v);
  };

  const tabs = [
    { key: 'pending' as const, label: 'Pending bills' },
    { key: 'invoices' as const, label: 'Invoices' },
  ];

  const dateLine = `${formatLongDate(today)} ${today.getFullYear()}`.toUpperCase();

  return (
    <View style={styles.root}>
      <StatusBar barStyle={t.statusBar} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.sm }]}
      >
        <FadeInView>
          <View>
            <WorkspaceHeader caption="RECEPTION DESK" />
            <View style={styles.avatarSlot}>
              <StaffAvatar initials={receptionist.initials} />
            </View>
          </View>
          <Text style={styles.eyebrow}>{dateLine}</Text>
          <View style={styles.titleRow}>
            <View style={styles.titleBox}>
              <GradientText colors={t.headingGradient} style={styles.title}>Billing</GradientText>
            </View>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="New bill"
              onPress={() => setNewOpen(true)}
              style={styles.addWrap}
            >
              <LinearGradient colors={gradients.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.add}>
                <Feather name="plus" size={16} color={brand.white} />
                <Text style={styles.addText}>New Bill</Text>
              </LinearGradient>
            </PressableScale>
          </View>
        </FadeInView>

        <FadeInView delay={60} style={styles.block}>
          <SearchField value={query} onChangeText={setQuery} placeholder="Search customer name or phone" />
        </FadeInView>

        <FadeInView delay={100} style={[styles.statRow, styles.block]}>
          <Stat label="PENDING BILLS" value={String(bills.length)} styles={styles} />
          <Stat label="BALANCE DUE" value={formatRupees(balanceDue)} styles={styles} />
          <GradientCard style={styles.flex} contentStyle={styles.heroPad}>
            <Text style={styles.heroLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              COLLECTED TODAY
            </Text>
            <Text style={styles.heroValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
              {formatRupees(collectedToday)}
            </Text>
          </GradientCard>
        </FadeInView>

        <FadeInView delay={140} style={styles.block}>
          <SegmentedToggle options={tabs} value={tab} onChange={setTab} />
        </FadeInView>

        <View style={[styles.sectionRow, styles.block]}>
          <Text style={styles.section}>{tab === 'pending' ? 'Pending bills' : 'Invoices'}</Text>
          <Text style={styles.count}>
            {tab === 'pending' ? `${count} awaiting checkout` : `${count} paid`}
          </Text>
        </View>

        {count === 0 ? (
          <Text style={styles.empty}>
            {query.trim() ? 'No bills match this search' : tab === 'pending' ? 'All bills are paid' : 'No invoices yet'}
          </Text>
        ) : (
          <>
            {tab === 'pending'
              ? shownPending.map((b, i) => (
                  <FadeInView key={b.id} delay={Math.min(showAll ? Math.max(i - PREVIEW, 0) : i, 6) * 70}>
                    <BillCard bill={b} onCheckout={() => setCheckoutId(b.id)} />
                  </FadeInView>
                ))
              : shownPaid.map((inv, i) => (
                  <FadeInView key={inv.id} delay={Math.min(showAll ? Math.max(i - PREVIEW, 0) : i, 6) * 70}>
                    <InvoiceCard invoice={inv} />
                  </FadeInView>
                ))}
            {count > PREVIEW && (
              <LoadMoreButton remaining={count - PREVIEW} expanded={showAll} onPress={toggleMore} />
            )}
          </>
        )}
      </ScrollView>

      <CheckoutSheet bill={selected} onClose={() => setCheckoutId(null)} onConfirm={checkout} />
              <NewBillSheet visible={newOpen} customers={customers} onClose={() => setNewOpen(false)} onSave={addBill} />
    </View>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    scroll: { paddingHorizontal: spacing.md, paddingBottom: 140 },
    flex: { flex: 1 },
    block: { marginTop: spacing.md },
    avatarSlot: { position: 'absolute', right: 0, top: 6 },
    eyebrow: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 2, color: t.textMuted, marginTop: spacing.md },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    titleBox: { flex: 1, paddingRight: 8 },
    title: { fontFamily: fonts.heading, fontSize: 34, lineHeight: 42 },
    addWrap: { borderRadius: 22, boxShadow: '0px 8px 18px rgba(104, 51, 124, 0.3)' },
    add: { height: 44, paddingHorizontal: 16, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
    addText: { fontFamily: fonts.sansBold, fontSize: 14, color: brand.white },
    statRow: { flexDirection: 'row', gap: 10 },
    stat: {
      padding: 14,
      borderRadius: 22,
      backgroundColor: t.surface,
      boxShadow: '0px 8px 20px rgba(104, 51, 124, 0.14)',
    },
    statLabel: { fontFamily: fonts.sans, fontSize: 9.5, letterSpacing: 1, color: t.textMuted },
    statValue: { fontFamily: fonts.heading, fontSize: 22, color: t.text, marginTop: 10 },
    heroPad: { padding: 14 },
    heroLabel: { fontFamily: fonts.sans, fontSize: 9.5, letterSpacing: 1, color: 'rgba(255,255,255,0.85)' },
    heroValue: { fontFamily: fonts.heading, fontSize: 22, color: brand.white, marginTop: 10 },
    sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
    section: { fontFamily: fonts.heading, fontSize: 24, color: t.text, marginBottom: 6 },
    count: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted },
    empty: { fontFamily: fonts.sans, fontSize: 14, color: t.textMuted, textAlign: 'center', marginTop: spacing.xl },
  });
