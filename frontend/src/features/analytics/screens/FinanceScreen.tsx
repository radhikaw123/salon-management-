import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, fonts, spacing, useTheme, type AppTheme } from '../../../shared/theme';
import { OwnerWorkspaceHeader } from '../../../shared/components/OwnerWorkspaceHeader';
import { SegmentedToggle } from '../../../shared/components/SegmentedToggle';
import { GradientText } from '../../../shared/components/GradientText';
import { PressableScale } from '../../../shared/components/PressableScale';
import { MetricTile } from '../../../shared/components/MetricTile';
import { formatRupee } from '../../../shared/api/mockData';
import { formatFullDate } from '@/features/staff/format';
import { PayoutSheet, type PayoutRequest } from '../components/PayoutSheet';
import { STAFF_PAYOUTS, daysBetween, payoutFor } from '../payout';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { RevenueSheet } from '../components/RevenueSheet';
import { DEFAULT_REVENUE, effectiveCommissionRate, netRevenue, type RevenueData } from '../revenue';

type Segment = 'overview' | 'payroll';

const SEGMENTS = [
  { key: 'overview' as const, label: 'Overview' },
  { key: 'payroll' as const, label: 'Payroll & commission' },
];

const categoryBars = [
  { label: 'Hair', percent: 42 },
  { label: 'Skin', percent: 28 },
  { label: 'Nails', percent: 14 },
  { label: 'Makeup', percent: 10 },
  { label: 'Other', percent: 6 },
];
const PAYROLL = 124000;
const BASE_SALARY = 78000;
const COMMISSION = 46000;
export const FinanceScreen = () => {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const [segment, setSegment] = useState<Segment>('overview');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [revenue, setRevenue] = useState<RevenueData>(DEFAULT_REVENUE);
const [revenueOpen, setRevenueOpen] = useState(false);
const gross = netRevenue(revenue); // Service + Retail − Discounts − Refunds
const commissionRate = effectiveCommissionRate(COMMISSION, gross);
const payrollShare = effectiveCommissionRate(PAYROLL, gross);
  const [request, setRequest] = useState<PayoutRequest | null>(null);
    const [paid, setPaid] = useState<string[]>([]); // stays paid even if payouts are generated again
  const [selected, setSelected] = useState<{ id: string; name: string; amount: number } | null>(null);
  const isPaid = !!selected && paid.includes(selected.id);

  const pay = () => {
    if (!selected || isPaid) return;
    setPaid((list) => [...list, selected.id]);
    setSelected(null);
  };
  // payouts appear after "Generate": the chosen people, paid for the chosen days
  const days = request ? daysBetween(request.from, request.to) : 0;
  const rows = useMemo(() => {
    if (!request) return [];
    return STAFF_PAYOUTS.filter((p) => request.who === 'all' || p.name === request.who).map((p) => ({
      p,
      amount: payoutFor(p, days),
    }));
  }, [request, days]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle={theme.statusBar} />

      <OwnerWorkspaceHeader
        topInset={insets.top}
        eyebrow="FINANCIAL PULSE"
        title="Money, made clear."
        subtitle="Revenue, payroll and payouts"
        onProfilePress={() =>
          navigation.navigate('Profile', {
            name: 'Isabella Rossi',
            subtitle: 'Salon Owner & Director · ID OWN-0001',
            caption: 'OWNER WORKSPACE',
            initials: 'IR',
          })
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        <SegmentedToggle options={SEGMENTS} value={segment} onChange={setSegment} />

        {segment === 'overview' ? (
          <View>
            <View style={styles.tileRow}>
  <PressableScale
    accessibilityRole="button"
    accessibilityLabel="Net revenue breakdown"
    onPress={() => setRevenueOpen(true)}
    style={{ flex: 1 }}
  >
    <MetricTile filled label="NET REVENUE" value={formatRupee(gross)} caption="Tap for breakdown" />
  </PressableScale>
  <MetricTile label="PAYROLL" value={formatRupee(PAYROLL)} caption="Including commission" />
</View>
<View style={styles.card}>
  <Text style={styles.eyebrow}>PAYROLL VS REVENUE</Text>
  <GradientText colors={theme.headingGradient} style={styles.cardTitle}>Payroll share</GradientText>
  {[
    ['Commission', formatRupee(COMMISSION)],
    ['Payroll share of revenue', `${payrollShare.toFixed(1)}%`],
  ].map(([label, value]) => (
    <View key={label} style={styles.line}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text style={styles.lineValue}>{value}</Text>
    </View>
  ))}
</View>
            <View style={styles.card}>
              <Text style={styles.eyebrow}>MONTHLY REPORT</Text>
              <GradientText colors={theme.headingGradient} style={styles.cardTitle}>
                Revenue by category
              </GradientText>
              <Text style={styles.cardNote}>
                Hair services continue to lead, contributing 42% of November revenue.
              </Text>

              <TouchableOpacity style={styles.downloadRow} activeOpacity={0.7}>
                <Text style={styles.downloadLink}>Download report</Text>
                <Ionicons name="arrow-forward" size={12} color={styles.downloadLink.color as string} style={{ marginLeft: 4 }} />
              </TouchableOpacity>

              {categoryBars.map((item) => (
                <View key={item.label} style={styles.barRow}>
                  <Text style={styles.barLabel}>{item.label}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${item.percent}%` }]} />
                  </View>
                  <Text style={styles.barPercent}>{item.percent}%</Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View>
            {/* total payroll, base salary and commission in one line */}
            <View style={styles.tileRow}>
              <MetricTile label="TOTAL PAYROLL" value={formatRupee(PAYROLL)} caption="Base + commission" />
<MetricTile label="BASE SALARY" value={formatRupee(BASE_SALARY)} caption="12 staff" />
<MetricTile label="COMMISSION" value={formatRupee(COMMISSION)} caption={`${commissionRate.toFixed(1)}% of revenue`} />
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.eyebrow}>STAFF PAYOUTS</Text>
                  <GradientText colors={theme.headingGradient} style={styles.cardTitle}>
                    This month
                  </GradientText>
                </View>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel="Generate payout"
                  onPress={() => setSheetOpen(true)}
                  style={styles.genWrap}
                >
                 <LinearGradient
  colors={
    theme.mode === 'dark'
      ? ['#FFFFFF', '#FFFFFF']
      : theme.buttonGradient
  }
  start={{ x: 0, y: 0.5 }}
  end={{ x: 1, y: 0.5 }}
  style={styles.gen}
>
  <Feather
    name="file-text"
    size={14}
    color={theme.mode === 'dark' ? '#000000' : theme.buttonText}
  />
  <Text style={styles.genText}>Generate</Text>
</LinearGradient>
                </PressableScale>
              </View>

              {request ? (
                <>
                  <Text style={styles.rangeText}>
                    {formatFullDate(request.from)} – {formatFullDate(request.to)} · {days} {days === 1 ? 'day' : 'days'}
                  </Text>
                  {rows.map(({ p, amount }, i) => (
                                       <PressableScale
                      key={p.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${p.name}, payment`}
                      onPress={() => setSelected({ id: p.id, name: p.name, amount })}
                      style={[styles.payoutRow, i > 0 && styles.payoutDivider]}
                    >
                      <LinearGradient
                        colors={theme.buttonGradient}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={styles.payoutAvatar}
                      >
                        <Text style={styles.payoutInitials}>{p.initials}</Text>
                      </LinearGradient>
                      <View style={{ flex: 1, gap: 3 }}>
                        <Text style={styles.payoutName} numberOfLines={1}>
                          {p.name}
                        </Text>
                        {paid.includes(p.id) && <StatusBadge label="PAID" />}
                      </View>
                      <View style={styles.payoutRight}>
                        <Text style={styles.payoutAmount}>{formatRupee(amount)}</Text>
                        <Text style={styles.payoutCaption}>{p.commissionPct}% COMMISSION</Text>
                      </View>
                    </PressableScale>
                  ))}
                </>
              ) : (
                <Text style={styles.empty}>Tap Generate to create payouts for a date range.</Text>
              )}
            </View>
          </View>
        )}

        <View style={{ height: 110 }} />
      </ScrollView>
            <Modal visible={!!selected} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogEyebrow}>STAFF PAYOUT</Text>
            <Text style={styles.dialogTitle}>{selected?.name}</Text>
            <Text style={styles.dialogAmount}>{formatRupee(selected?.amount ?? 0)}</Text>
            {request && (
              <Text style={styles.dialogNote}>
                {formatFullDate(request.from)} – {formatFullDate(request.to)} · {days} {days === 1 ? 'day' : 'days'}
              </Text>
            )}
            {isPaid && <StatusBadge label="PAID" />}

            <View style={styles.dialogRow}>
              <PressableScale accessibilityRole="button" onPress={() => setSelected(null)} style={[styles.dialogBtn, styles.cancelBtn]}>
                <Text style={styles.cancelText}>Cancel</Text>
              </PressableScale>
              <PressableScale
                accessibilityRole="button"
                accessibilityState={{ disabled: isPaid }}
                disabled={isPaid}
                onPress={pay}
                style={[styles.dialogBtn, isPaid && { opacity: 0.5 }]}
              >
                <LinearGradient
                  colors={isPaid ? [theme.divider, theme.divider] : theme.buttonGradient}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.payGrad}
                >
                  <Text style={[styles.payText, isPaid && { color: theme.textMuted }]}>{isPaid ? 'Paid' : 'Pay'}</Text>
                </LinearGradient>
              </PressableScale>
            </View>
          </View>
        </View>
      </Modal>
      <PayoutSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} onGenerate={setRequest} />
        <RevenueSheet visible={revenueOpen} data={revenue} onClose={() => setRevenueOpen(false)} onSave={setRevenue} />
    </View>
  );
};

const makeStyles = (theme: AppTheme) => {
  const color = theme.mode === 'color';
  const rose = color ? brand.rose : theme.textMuted;
  const brown = color ? brand.purple : theme.text;
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: theme.bg },
    scrollContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, paddingTop: spacing.sm },

    tileRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, marginBottom: spacing.md },

    card: {
      backgroundColor: theme.card,
      borderRadius: 24,
      padding: 16,
      marginBottom: spacing.md,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.2)',
    },
    cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
    eyebrow: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2, color: theme.text },
    cardTitle: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 34 },
    cardNote: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 18, color: rose, marginTop: 4 },

    genWrap: { borderRadius: 20, marginTop: 4, boxShadow: '2px 4px 8px rgba(107, 74, 58, 0.25)' },
    gen: { height: 36, paddingHorizontal: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
    genText: { fontFamily: fonts.sansBold, fontSize: 12, color: theme.mode === 'dark' ? '#000000' : theme.buttonText },

    rangeText: { fontFamily: fonts.sans, fontSize: 12, color: rose, marginTop: 8, marginBottom: 4 },
    empty: { fontFamily: fonts.sans, fontSize: 13, color: rose, marginTop: 12 },
    payoutRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    payoutDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color ? brand.white : theme.divider },
    payoutAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    payoutInitials: { fontFamily: fonts.sansBold, fontSize: 12, color: theme.buttonText },
    payoutName: { flex: 1, fontFamily: fonts.heading, fontSize: 18, color: theme.text },
    payoutRight: { alignItems: 'flex-end' },
    payoutAmount: { fontFamily: fonts.headingBold, fontSize: 17, color: brown },
    payoutCaption: { fontFamily: fonts.sans, fontSize: 9, letterSpacing: 1, color: rose, marginTop: 1 },

    downloadRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, marginBottom: spacing.md },
    downloadLink: { fontFamily: fonts.sansBold, fontSize: 12, color: rose },
    barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    barLabel: { width: 60, fontFamily: fonts.sansMedium, fontSize: 12, color: theme.text },
    barTrack: { flex: 1, height: 8, borderRadius: 4, marginHorizontal: spacing.sm, overflow: 'hidden', backgroundColor: theme.surface },
    barFill: { height: '100%', borderRadius: 4, backgroundColor: color ? brand.rose : theme.text },
    barPercent: { width: 34, fontFamily: fonts.sansBold, fontSize: 11, color: rose, textAlign: 'right' },
        backdrop: { flex: 1, backgroundColor: theme.mode === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(107, 74, 58, 0.3)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
    dialog: { width: '100%', maxWidth: 340, backgroundColor: theme.surface, borderRadius: 26, padding: spacing.xl, alignItems: 'center', gap: 6 },
    dialogEyebrow: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2, color: theme.text },
    dialogTitle: { fontFamily: fonts.heading, fontSize: 26, color: color ? brand.rose : theme.text, textAlign: 'center' },
    dialogAmount: { fontFamily: fonts.headingBold, fontSize: 34, color: brown },
    dialogNote: { fontFamily: fonts.sans, fontSize: 12, color: rose, textAlign: 'center', marginBottom: 4 },
    dialogRow: { flexDirection: 'row', gap: 12, width: '100%', marginTop: spacing.md },
    dialogBtn: { flex: 1, height: 48, borderRadius: 24, overflow: 'hidden' },
    cancelBtn: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: theme.outline },
    cancelText: { fontFamily: fonts.sansBold, fontSize: 14, color: theme.text },
    payGrad: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    payText: { fontFamily: fonts.sansBold, fontSize: 14, color: theme.buttonText },
    line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color ? brand.white : theme.divider },
lineLabel: { fontFamily: fonts.sans, fontSize: 13, color: rose },
lineValue: { fontFamily: fonts.sansBold, fontSize: 14, color: theme.text },
  });
};