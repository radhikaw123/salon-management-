import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { GradientCard } from '@/shared/components/GradientCard';
import { PillRow } from '@/shared/components/PillRow';
import { PressableScale } from '@/shared/components/PressableScale';
import { FadeInView } from '@/shared/components/FadeInView';
import { LoadMoreButton } from '@/shared/components/LoadMoreButton';
import { FilterDropdown } from './FilterDropdown';
import { rangeFor } from '../earnings';
import { MONTH_NAMES } from '../format';
import { MonthYearPicker } from './MonthYearPicker';
import {
  mockHistory,
  mockStaffCustomers,
  staffSummary,
  weeklyTrend,
  type ServiceCategory,
} from '../mock';

const PREVIEW = 3; // services shown before "Load more"

type Filter = 'All services' | ServiceCategory;
type Period = 'week' | 'month' | 'all';

const FILTERS: { key: Filter; label: string }[] = (
  ['All services', 'Hair color', 'Hair care', 'Styling'] as Filter[]
).map((f) => ({ key: f, label: f }));

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: 'This week' },
  { key: 'month', label: 'This month' },
  { key: 'all', label: 'All time' },
];

const monthKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

// "All dates" plus the current month and the 5 before it
function buildMonthOptions() {
  const now = new Date();
  const options = [{ key: 'all', label: 'All dates' }];
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    options.push({ key: monthKey(d), label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}` });
  }
  return options;
}

function TrendBar({ height, color, index }: { height: number; color: string; index: number }) {
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(rise, {
      toValue: 1, duration: 420, delay: 80 + index * 45,
      easing: Easing.out(Easing.cubic), useNativeDriver: true, isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [index, rise]);
  return (
    <View style={{ width: 8, height, overflow: 'hidden', borderRadius: 6 }}>
      <Animated.View style={{
        width: '100%', height, borderRadius: 6, backgroundColor: color,
        transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }],
      }} />
    </View>
  );
}

export function HistoryView() {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
 
const rose = t.mode === 'color' ? brand.rose : t.textMuted;
const light = t.mode === 'light';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All services');
  const [period, setPeriod] = useState<Period>('week');
  const [month, setMonth] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const range = period === 'all' ? null : rangeFor(period, null);

    return mockHistory
      .map((h) => ({ h, c: mockStaffCustomers.find((c) => c.id === h.customerId)! }))
      .filter(({ h, c }) => {
        const t = new Date(h.completedAt);
        return (
          (!range || (t >= range.start && t <= range.end)) &&
          (month === 'all' || monthKey(t) === month) &&
          (filter === 'All services' || h.category === filter) &&
          (!q || c.name.toLowerCase().includes(q) || h.service.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.h.completedAt.localeCompare(a.h.completedAt));
  }, [query, filter, period, month]);

  // changing a filter starts again with the short list
  useEffect(() => setShowAll(false), [query, filter, period, month]);
  const visible = showAll ? rows : rows.slice(0, PREVIEW);
  const firstName = staffSummary.staffName.split(' ')[0].toUpperCase();

  const filtersOn = query.trim() !== '' || filter !== 'All services' || period !== 'week' || month !== 'all';
  const reset = () => {
    setQuery('');
    setFilter('All services');
    setPeriod('week');
    setMonth('all');
  };

  return (
    <>
      <FadeInView delay={0}>
        <GradientCard
  style={styles.hero}
  contentStyle={styles.heroContent}
  tone={light ? 'cream' : 'gradient'}
>
          <View style={styles.heroText}>
            <Text style={styles.heroLabel}>COMPLETED BY {firstName}</Text>
            <Text style={styles.heroValue}>{staffSummary.completedServices} services</Text>
            <Text style={styles.heroCaption}>{staffSummary.avgCommissionPct}% average commission</Text>
          </View>
          <View style={styles.bars}>
            {weeklyTrend.map((v, i) => (
              <TrendBar key={i} index={i} height={14 + v * 66}
                color={i === weeklyTrend.length - 1
  ? (light ? '#000000' : brand.white)
  : (light ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.4)')} />
            ))}
          </View>
        </GradientCard>
      </FadeInView>

      <FadeInView delay={80}>
        <View style={styles.search}>
          <Feather name="search" size={16} color={rose} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search customer history"
            placeholderTextColor={rose}
            style={styles.searchInput}
            autoCorrect={false}
          />
        </View>
      </FadeInView>

      <FadeInView delay={160}>
        <View style={styles.chipRow}>
          <MonthYearPicker
  label={month === 'all' ? 'Date' : `${MONTH_NAMES[Number(month.split('-')[1])]} ${month.split('-')[0]}`}
  value={month}
  onSelect={(key) => {
    setMonth(key);
    setPeriod(key === 'all' ? 'week' : 'all'); // a month and a quick period would cancel each other out
  }}
/>
          <FilterDropdown
            label={PERIODS.find((p) => p.key === period)!.label}
            options={PERIODS}
            value={period}
            onSelect={(key) => {
              setPeriod(key as Period);
              setMonth('all');
            }}
          />
        </View>
        <View style={styles.pills}>
          <PillRow options={FILTERS} value={filter} onChange={setFilter} />
        </View>
      </FadeInView>

      <View style={styles.resultRow}>
        <Text style={styles.resultText}>
          {rows.length} {rows.length === 1 ? 'service' : 'services'} found
        </Text>
        {filtersOn && (
          <Pressable accessibilityRole="button" hitSlop={10} onPress={reset}>
            <Text style={styles.reset}>Reset filters</Text>
          </Pressable>
        )}
      </View>

      {rows.length === 0 ? (
        <Text style={styles.empty}>No services match these filters</Text>
      ) : (
        visible.map(({ h, c }, i) => (
          <FadeInView
            key={h.id}
            delay={Math.min(showAll ? Math.max(i - PREVIEW, 0) : i, 6) * 70}
          >
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`${c.name}, view all visits`}
              onPress={() => navigation.navigate('CustomerVisits', { customerId: c.id })}
              style={styles.card}
            >
                                          <LinearGradient
                colors={t.buttonGradient}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.accent}
              />
              <View style={styles.cardBody}>
                <LinearGradient
                  colors={t.avatarGradient}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.avatar}
                >
                  <Text style={styles.initials}>{c.initials}</Text>
                </LinearGradient>
                <View style={styles.cardText}>
                  <StatusBadge label="COMPLETED" />
                  <Text style={styles.name}>{c.name}</Text>
                  <Text style={styles.service}>{h.service}</Text>
                </View>
                <Feather name="chevron-right" size={20} color={t.text} />
              </View>
            </PressableScale>
          </FadeInView>
        ))
      )}

      {rows.length > PREVIEW && (
        <LoadMoreButton
          remaining={rows.length - PREVIEW}
          expanded={showAll}
          onPress={() => setShowAll((v) => !v)}
        />
      )}
    </>
  );
}

const makeStyles = (t: AppTheme) => StyleSheet.create({
hero: { marginTop: spacing.sm },
heroContent: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingVertical: 16 },
  heroText: { flex: 1 },
  heroLabel: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 2, color: t.mode === 'light' ? t.textMuted : 'rgba(255,255,255,0.85)'  },
  heroValue: { fontFamily: fonts.heading, fontSize: 30,color: t.mode === 'light' ? t.text : brand.white, marginTop: 4 },
heroCaption: { fontFamily: fonts.sans, fontSize: 12, color: t.mode === 'light' ? t.textMuted : 'rgba(255,255,255,0.9)', marginTop: 4 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
 search: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
  height: 42,
  marginTop: spacing.sm,
  paddingHorizontal: 14,
  borderRadius: 14,
  backgroundColor: t.card,
  boxShadow: '0px 6px 16px rgba(104, 51, 124, 0.12)',
},
 searchInput: { flex: 1, fontFamily: fonts.sans, fontSize: 14, color: t.text },
chipRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
pills: { marginTop: spacing.sm },
resultRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  resultText: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted },
  reset: { fontFamily: fonts.sansBold, fontSize: 13, color: t.accent, textDecorationLine: 'underline' },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: t.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  card: {
  flexDirection: 'row',
  backgroundColor: t.surface,
  borderRadius: 22,
  overflow: 'hidden',
  marginTop: 10,
  boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)',
},
  accent: { width: 5 },
  cardBody: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 10 },
avatar: { width: 96, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
initials: { fontFamily: fonts.heading, fontSize: 18, color: brand.white },
  cardText: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 22, color: t.text },
  service: { fontFamily: fonts.sans, fontSize: 12, color: t.mode === 'color' ? brand.rose : t.textMuted },
});