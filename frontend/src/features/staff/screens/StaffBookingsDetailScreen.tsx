import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { colors, brand, fonts, spacing, radius, useTheme, type AppTheme } from '../../../shared/theme';
import { GradientText } from '../../../shared/components/GradientText';
import { mockStaffBookingsMap, StaffBookingItem, formatRupee } from '../../../shared/api/mockData';

type Props = NativeStackScreenProps<RootStackParamList, 'StaffBookingsDetail'>;
type StatusFilter = 'All' | 'Completed' | 'In Progress' | 'Upcoming';

const initialsOf = (name: string) => {
  const p = name.trim().split(' ').filter(Boolean);
  return (p.length > 1 ? p[0][0] + p[1][0] : name.slice(0, 2)).toUpperCase();
};

export const StaffBookingsDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { staffId, staffName, staffRole, initials, totalBookings } = route.params;
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const dark = theme.mode === 'dark';
  const rose = theme.mode === 'color' ? brand.rose : theme.textMuted;
  const onGrad = dark ? '#000000' : '#FFFFFF';
  const grad = (theme.mode === 'color'
    ? ['#C27D88', '#6b4a3a', '#B56B78']
    : dark ? ['#FFFFFF', '#FFFFFF'] : theme.buttonGradient) as unknown as readonly [string, string, ...string[]];
  const GradFill = () => (
    <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
  );

  const [activeFilter, setActiveFilter] = useState<StatusFilter>('All');

  const allBookings: StaffBookingItem[] = useMemo(() => {
    if (mockStaffBookingsMap[staffId]) return mockStaffBookingsMap[staffId];
    return [
      { id: 'b_f1', clientName: 'Sophia Miller', serviceName: 'Classic Haircut & Blowdry', time: '10:00 AM', duration: '45m', price: 1200, status: 'Completed' },
      { id: 'b_f2', clientName: 'Zara Khan', serviceName: 'Global Gloss & Refresh', time: '01:30 PM', duration: '1h 30m', price: 3200, status: 'In Progress' },
      { id: 'b_f3', clientName: 'Kriti Sharma', serviceName: 'Deep Conditioning Ritual', time: '04:00 PM', duration: '45m', price: 2100, status: 'Upcoming' },
    ];
  }, [staffId]);

  const filteredBookings = useMemo(
    () => (activeFilter === 'All' ? allBookings : allBookings.filter((b) => b.status === activeFilter)),
    [allBookings, activeFilter],
  );
  const totalRevenue = useMemo(() => allBookings.reduce((sum, b) => sum + b.price, 0), [allBookings]);

  const statusStyle = (s: StaffBookingItem['status']) =>
    s === 'Completed'
      ? { bg: 'rgba(62,142,107,0.16)', fg: '#2F7A58' }
      : s === 'In Progress'
      ? { bg: 'rgba(182,89,91,0.16)', fg: '#B6595B' }
      : { bg: theme.accentSoft, fg: theme.textMuted };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle={theme.statusBar} />

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 20) + spacing.xs }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <Ionicons name="chevron-back" size={20} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.titleBox}>
          <Text style={styles.eyebrow}>EMPLOYEE ACCESS</Text>
          <GradientText colors={theme.headingGradient} style={styles.title}>{staffName}</GradientText>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countPillText}>{totalBookings || allBookings.length} bookings</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero card */}
        <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCard}>
          <View style={styles.heroRow}>
            <View style={styles.heroAvatar}>
              <Text style={styles.heroInitials}>{initials || initialsOf(staffName)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroName} numberOfLines={1}>{staffName}</Text>
              <View style={styles.rolePill}>
                <Text style={styles.rolePillText}>{staffRole}</Text>
              </View>
            </View>
          </View>

          <View style={styles.metrics}>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{allBookings.length}</Text>
              <Text style={styles.metricLabel}>Today's Clients</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{formatRupee(totalRevenue)}</Text>
              <Text style={styles.metricLabel}>Booked Value</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metric}>
              <Text style={styles.metricValue}>4.9 ★</Text>
              <Text style={styles.metricLabel}>Client Rating</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Filters */}
        <View style={styles.filterRow}>
          {(['All', 'Completed', 'In Progress', 'Upcoming'] as StatusFilter[]).map((tab) => {
            const on = activeFilter === tab;
            const count = tab === 'All' ? allBookings.length : allBookings.filter((b) => b.status === tab).length;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.chip, on && styles.chipActive]}
                onPress={() => setActiveFilter(tab)}
                activeOpacity={0.8}
              >
                {on && <GradFill />}
                <Text numberOfLines={1} style={[styles.chipText, on && { color: onGrad, fontWeight: '700' }]}>
                  {tab} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section header */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionHeading}>
            {activeFilter === 'All' ? 'ALL CLIENT APPOINTMENTS' : `${activeFilter.toUpperCase()} APPOINTMENTS`}
          </Text>
          <Text style={[styles.sectionCount, { color: rose }]}>{filteredBookings.length} clients</Text>
        </View>

        {/* Bookings */}
        {filteredBookings.length === 0 ? (
          <View style={styles.listCard}>
            <View style={styles.empty}>
              <Ionicons name="calendar-outline" size={32} color={rose} />
              <Text style={styles.emptyTitle}>No {activeFilter.toLowerCase()} appointments</Text>
              <Text style={styles.emptySub}>There are currently no clients matching this status.</Text>
            </View>
          </View>
        ) : (
          <View style={styles.listCard}>
            {filteredBookings.map((b, i) => {
              const st = statusStyle(b.status);
              return (
                <View key={b.id} style={[styles.bookingRow, i < filteredBookings.length - 1 && styles.bookingDivider]}>
                  <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.clientAvatar}>
                    <Text style={[styles.clientInitials, { color: onGrad }]}>{initialsOf(b.clientName)}</Text>
                  </LinearGradient>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.clientName} numberOfLines={1}>{b.clientName}</Text>
                    <Text style={styles.serviceName} numberOfLines={1}>{b.serviceName}</Text>
                    <View style={styles.timeRow}>
                      <Ionicons name="time-outline" size={12} color={rose} />
                      <Text style={[styles.timeText, { color: rose }]}>{b.time} · {b.duration}</Text>
                    </View>
                  </View>

                  <View style={styles.rightCol}>
                    <Text style={styles.price}>{formatRupee(b.price)}</Text>
                    <View style={[styles.statusPill, { backgroundColor: st.bg }]}>
                      <Text style={[styles.statusText, { color: st.fg }]}>{b.status}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const makeStyles = (theme: AppTheme) => {
  const rose = theme.mode === 'color' ? brand.rose : theme.textMuted;
  const border = theme.mode === 'color' ? brand.purple : theme.outline;
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: theme.bg },
    topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, backgroundColor: theme.bg },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.card, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: border },
    titleBox: { flex: 1, marginLeft: spacing.md },
    eyebrow: { fontFamily: fonts.sans, fontSize: 9.5, letterSpacing: 2, color: theme.text },
    title: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 36 },
    countPill: { backgroundColor: theme.card, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, borderWidth: 1, borderColor: border },
    countPillText: { fontFamily: fonts.sansMedium, fontSize: 11, color: theme.text },

    scrollContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },

    heroCard: { borderRadius: 26, padding: spacing.md, marginBottom: spacing.lg, boxShadow: '0px 8px 16px rgba(107, 74, 58, 0.3)' },
    heroRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
        heroAvatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: theme.mode === 'dark' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.22)', borderWidth: 2, borderColor: theme.mode === 'dark' ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.4)', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
    heroInitials: { fontFamily: fonts.sansBold, fontSize: 18, color: theme.mode === 'dark' ? '#000000' : '#FFFFFF' },
    heroName: { fontFamily: fonts.heading, fontSize: 22, color: theme.mode === 'dark' ? '#000000' : '#FFFFFF', marginBottom: 4 },
    rolePill: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
    rolePillText: { fontFamily: fonts.sansMedium, fontSize: 11, color: theme.mode === 'dark' ? '#000000' : '#FFFFFF' },
    metrics: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.18)', borderRadius: 16, paddingVertical: 10, paddingHorizontal: spacing.sm },
    metric: { flex: 1, alignItems: 'center' },
    metricDivider: { width: 1, height: 26, backgroundColor: 'rgba(255,255,255,0.25)' },
    metricValue: { fontFamily: fonts.sansBold, fontSize: 15, color: theme.mode === 'dark' ? '#000000' : '#FFFFFF', marginBottom: 2 },
    metricLabel: { fontFamily: fonts.sans, fontSize: 10, color: theme.mode === 'dark' ? '#000000' : 'rgba(255,255,255,0.8)' },

    filterRow: { flexDirection: 'row', flexWrap: 'nowrap', gap: 6, marginBottom: spacing.md },
    chip: { flexShrink: 1, paddingHorizontal: 10, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: theme.card, borderWidth: 1, borderColor: border, overflow: 'hidden' },
    chipActive: { borderColor: 'transparent' },
    chipText: { fontFamily: fonts.sansMedium, fontSize: 10.5, color: rose },

    sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
    sectionHeading: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2, color: theme.text },
    sectionCount: { fontFamily: fonts.sans, fontSize: 11 },

    listCard: { backgroundColor: theme.card, borderRadius: 26, paddingHorizontal: spacing.md, paddingVertical: 4, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)' },
    bookingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
    bookingDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.divider },
    clientAvatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
    clientInitials: { fontFamily: fonts.sansBold, fontSize: 14 },
    clientName: { fontFamily: fonts.heading, fontSize: 18, color: theme.text },
    serviceName: { fontFamily: fonts.sansBold, fontSize: 11.5, color: theme.text, marginTop: 1 },
    timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
    timeText: { fontFamily: fonts.sans, fontSize: 11 },
    rightCol: { alignItems: 'flex-end', gap: 5 },
    price: { fontFamily: fonts.heading, fontSize: 16, color: theme.text },
    statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
    statusText: { fontFamily: fonts.sansBold, fontSize: 9.5 },

    empty: { alignItems: 'center', paddingVertical: spacing.xl },
    emptyTitle: { fontFamily: fonts.sansBold, fontSize: 14, color: theme.text, marginTop: spacing.sm, marginBottom: 2 },
    emptySub: { fontFamily: fonts.sans, fontSize: 11.5, color: theme.textMuted, textAlign: 'center' },
  });
};