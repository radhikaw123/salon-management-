import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, View, Text, TextInput, ScrollView, StyleSheet, StatusBar, LayoutAnimation } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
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

function Stat({
  label,
  value,
  styles,
  gradient,
}: {
  label: string;
  value: string;
  styles: ReturnType<typeof makeStyles>;
  gradient?: readonly [string, string, ...string[]];
}) {
  const inner = (
    <>
      <Text style={[styles.statLabel, gradient && styles.statLabelOn]} numberOfLines={2}>{label}</Text>
      <Text style={[styles.statValue, gradient && styles.statValueOn]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {value}
      </Text>
    </>
  );
  return (
    <View style={styles.statWrap}>
      {gradient ? (
        <LinearGradient colors={gradient} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.stat}>
          {inner}
        </LinearGradient>
      ) : (
        <View style={[styles.stat, styles.statCream]}>{inner}</View>
      )}
    </View>
  );
}

export function ReceptionBillingScreen() {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const dark = t.mode === 'dark';
  const insets = useSafeAreaInsets();
  const { bills, invoices, checkout, addBill } = useBilling();

  const [tab, setTab] = useState<Tab>('pending');
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const changeQuery = (value: string) => {
    setQuery(value);
    setShowSuggestions(Boolean(value.trim()));
  };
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
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!showSuggestions || !q) return [];
    const phoneQuery = /^[+\d().\s-]+$/.test(q) ? digits(q) : '';
    const rank = ({ name, phone }: { name: string; phone: string }) => {
      const normalized = name.toLowerCase();
      if (normalized.split(/\s+/).some((word) => word.startsWith(q))) return 0;
      if (normalized.includes(q)) return 1;
      return phoneQuery && digits(phone).includes(phoneQuery) ? 2 : 3;
    };
    return customers.filter((customer) => rank(customer) < 3)
      .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name)).slice(0, 5);
  }, [customers, query, showSuggestions]);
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
              <LinearGradient
  colors={dark ? (['#FFFFFF', '#FFFFFF'] as const) : t.buttonGradient}
  start={{ x: 0, y: 0.5 }}
  end={{ x: 1, y: 0.5 }}
  style={styles.add}
>
  <Feather name="plus" size={16} color={dark ? '#000000' : t.buttonText} />
  <Text style={styles.addText}>Bill</Text>
</LinearGradient>
            </PressableScale>
          </View>
        </FadeInView>

        <FadeInView delay={60} style={styles.block}>
  {t.mode === 'color' ? (
    <View style={styles.colorSearch}>
      <Feather name="search" size={16} color={brand.rose} />
      <TextInput
        style={styles.colorSearchInput}
        value={query}
        onChangeText={changeQuery}
        accessibilityLabel="Search customer name or phone"
        placeholder="Search customer name or phone"
        placeholderTextColor={brand.rose}
      />
      {query.length > 0 && (
        <PressableScale accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={10} onPress={() => changeQuery('')}>
          <Feather name="x" size={16} color={brand.rose} />
        </PressableScale>
      )}
    </View>
  ) : (
    <View>
      <SearchField value={query} onChangeText={changeQuery} placeholder="Search customer name or phone" />
      {query.length > 0 && (
        <PressableScale accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={10} onPress={() => changeQuery('')} style={styles.clearBtn}>
          <Feather name="x" size={16} color={t.textMuted} />
        </PressableScale>
      )}
    </View>
  )}
  {suggestions.length > 0 && (
    <View style={styles.suggestions}>
      {suggestions.map(({ name, phone }, index) => (
        <PressableScale key={digits(phone) || name.toLowerCase()} accessibilityRole="button"
          accessibilityLabel={phone ? `${name}, ${phone}` : name}
          style={[styles.suggestionRow, index > 0 && styles.suggestionDivider]}
          onPress={() => {
            const duplicateName = customers.filter((c) => c.name.toLowerCase() === name.toLowerCase()).length > 1;
            setQuery(duplicateName && digits(phone) ? digits(phone) : name);
            setShowSuggestions(false);
            Keyboard.dismiss();
          }}>
          <Feather name="user" size={16} color={t.textMuted} />
          <Text numberOfLines={1} style={styles.suggestionName}>{name}</Text>
          {Boolean(phone) && <Text style={styles.suggestionPhone}>{phone}</Text>}
        </PressableScale>
      ))}
    </View>
  )}
</FadeInView>

        <FadeInView delay={100} style={[styles.statRow, styles.block]}>
  <Stat label="PENDING BILLS" value={String(bills.length)} styles={styles} />
  <Stat label="BALANCE DUE" value={formatRupees(balanceDue)} styles={styles} />
 <Stat
  label="COLLECTED TODAY"
  value={formatRupees(collectedToday)}
  styles={styles}
  gradient={dark ? (['#FFFFFF', '#FFFFFF'] as const) : t.buttonGradient}
/>
</FadeInView>

        <FadeInView delay={140} style={styles.block}>
          <SegmentedToggle options={tabs} value={tab} onChange={setTab} />
        </FadeInView>

        <View style={[styles.sectionRow, styles.block]}>
          <GradientText colors={t.headingGradient} style={styles.section}>
            {tab === 'pending' ? 'Pending bills' : 'Invoices'}
          </GradientText>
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

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const rose = color ? brand.rose : t.textMuted;
  const brown = color ? brand.purple : t.text;
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    scroll: { paddingHorizontal: spacing.md, paddingBottom: 140 },
    flex: { flex: 1 },
    block: { marginTop: spacing.sm },
    avatarSlot: { position: 'absolute', right: 0, top: 6 },
    eyebrow: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2, color: t.text, marginTop: spacing.sm },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
    titleBox: { flex: 1, paddingRight: 8 },
    title: { fontFamily: fonts.heading, fontSize: 40, lineHeight: 48 },
    addWrap: { borderRadius: 22, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)' },
add: { height: 40, paddingHorizontal: 18, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
addText: { fontFamily: fonts.sansBold, fontSize: 13, color: t.mode === 'dark' ? '#000000' : t.buttonText },
    suggestions: { marginTop: 6, borderWidth: 1, borderColor: t.outline, borderRadius: 16, backgroundColor: t.surface },
    suggestionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, minHeight: 44 },
    suggestionDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.outline },
    suggestionName: { flex: 1, color: t.text, fontFamily: fonts.sansMedium, fontSize: 13 },
    suggestionPhone: { color: t.textMuted, fontSize: 12 },
    colorSearch: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 16,
      height: 46,
      borderRadius: 16,
      backgroundColor: t.surface,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.2)',
    },
    colorSearchInput: { flex: 1, color: brand.rose, fontFamily: fonts.sans, fontSize: 13 },
    clearBtn: { position: 'absolute', right: 16, top: 0, bottom: 0, justifyContent: 'center' },
    statRow: { flexDirection: 'row', gap: 10 },
    statWrap: { flex: 1, minWidth: 0, borderRadius: 22, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.2)' },
stat: { height: 104, padding: 14, borderRadius: 22, justifyContent: 'space-between' },
   statCream: { backgroundColor: t.card },
statLabel: { fontFamily: fonts.sans, fontSize: 8.5, letterSpacing: 1, color: rose },
statLabelOn: { color: t.mode === 'dark' ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.9)' },
    statValue: { fontFamily: fonts.heading, fontSize: 22, color: brown },
statValueOn: { color: t.mode === 'dark' ? '#000000' : brand.white },
    heroPad: { padding: 14, minHeight: 104, justifyContent: 'space-between' },
    heroLabel: { fontFamily: fonts.sans, fontSize: 8.5, letterSpacing: 1.2, color: 'rgba(255,255,255,0.9)' },
    heroValue: { fontFamily: fonts.heading, fontSize: 26, color: brand.white },
    sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
    section: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 40 },
    count: { fontFamily: fonts.sans, fontSize: 11, color: rose },
    empty: { fontFamily: fonts.sans, fontSize: 14, color: rose, textAlign: 'center', marginTop: spacing.xl },
  });
};
