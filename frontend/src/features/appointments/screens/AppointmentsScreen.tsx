import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, View, Text, ScrollView, TextInput, StyleSheet, StatusBar, LayoutAnimation, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, fonts, gradients, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { GradientText } from '@/shared/components/GradientText';
import { WorkspaceHeader } from '@/shared/components/WorkspaceHeader';
import { PressableScale } from '@/shared/components/PressableScale';
import { SegmentedToggle } from '@/shared/components/SegmentedToggle';
import { SearchField } from '@/shared/components/SearchField';
import { FadeInView } from '@/shared/components/FadeInView';
import { LoadMoreButton } from '@/shared/components/LoadMoreButton';
import { ConfirmDialog, type DialogState } from '@/shared/components/ConfirmDialog';
import { StaffAvatar } from '@/features/staff/components/StaffAvatar';
import { FilterDropdown } from '@/features/staff/components/FilterDropdown';
import { WEEKDAY_FULL, MONTH_SHORT } from '@/features/staff/format';
import { AppointmentCard, type CardAction } from '../components/AppointmentCard';
import { DateStrip } from '../components/DateStrip';
import { StaffQueue } from '../components/StaffQueue';
import { DayCalendar } from '../components/DayCalendar';
import { LiveQueueView, countWaiting } from '../components/LiveQueueView';
import {
  AddAppointmentSheet,
  type BookingData,
} from '../components/AddAppointmentSheet';
import { WalkInSheet } from '../components/WalkInSheet';
import { useAppointments } from '../useAppointments';
import { receptionist, type Appointment, type AppointmentStatus } from '../mock';
import { appointmentsService } from '../appointments.service';

const PREVIEW = 5; // rows shown before "Load more"

type ScreenView = 'appointments' | 'queue';
type Layout = 'list' | 'calendar';

const LAYOUT_OPTIONS = [
  { key: 'list' as const, label: 'List view', icon: 'list' as const },
  { key: 'calendar' as const, label: 'Calendar view', icon: 'calendar' as const },
];

type StatusFilter = 'all' | 'upcoming' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled' | 'pending';

const STATUS_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All statuses' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'checked_in', label: 'Checked In' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'pending', label: 'Pending' },
];


const digits = (s: string) => s.replace(/\D/g, '');
const matches = (a: Appointment, f: StatusFilter) =>
  f === 'all' || (f === 'upcoming' ? a.status === 'pending' || a.status === 'confirmed' : a.status === f);

// text for the "are you sure?" popups
const DIALOGS: Record<
  Exclude<CardAction, 'confirm'>,
  { next: AppointmentStatus; title: string; message: (a: Appointment) => string; confirmLabel: string; cancelLabel: string }
> = {
  check_in: {
    next: 'checked_in',
    title: 'Check in customer?',
    message: (a) => `Mark ${a.customer} as arrived for ${a.service}.`,
    confirmLabel: 'Check in',
    cancelLabel: 'Not yet',
  },
  complete: {
    next: 'completed',
    title: 'Service completed?',
    message: (a) => `Confirm that ${a.service} for ${a.customer} is completed.`,
    confirmLabel: 'OK, done',
    cancelLabel: 'Not yet',
  },
  cancel: {
    next: 'cancelled',
    title: 'Cancel appointment?',
    message: (a) => `Are you sure you want to cancel ${a.customer}'s appointment?`,
    confirmLabel: 'Yes, cancel',
    cancelLabel: 'Keep it',
  },
};

export function AppointmentsScreen() {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const insets = useSafeAreaInsets();
const {
  items,
  catalog,
  loading,
  error,
  setStatus,
  refresh,
} = useAppointments();
const STAFF_OPTIONS = [
  { key: 'all', label: 'All staff' },
  ...catalog.employees
    .filter((employee) => employee.role === 'STAFF')
    .map((employee) => ({
      key: employee.name,
      label: employee.name,
    })),
];

const saveAppointment = async (data: BookingData): Promise<void> => {
  try {
    await appointmentsService.create(data);
    await refresh();

   setAddOpen(false);
showSuccess('Appointment booked successfully.');
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      'Unable to book appointment. Please try again.';

    Alert.alert('Booking failed', message);
    throw error;
  }
};
const saveWalkIn = async (data: BookingData): Promise<void> => {
  try {
    await appointmentsService.create(data);
    await refresh();

    setWalkInOpen(false);

showSuccess('Walk-in added and appointment saved successfully.');
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      'Unable to save walk-in. Please try again.';

    Alert.alert('Walk-in failed', message);
    throw error;
  }
};
// Wait for the booking sheet to finish closing, then show the app popup.
const showSuccess = (message: string) => {
  setTimeout(
    () =>
      setDialog({
        title: 'Success',
        message,
        confirmLabel: 'OK',
        onConfirm: () => setDialog(null),
      }),
    450,
  );
};
  const [status, setStatusFilter] = useState<StatusFilter>('all');
  const [staff, setStaff] = useState('all');
  const [day, setDay] = useState('0');
const [query, setQuery] = useState('');
const [showSuggestions, setShowSuggestions] = useState(false);
const changeQuery = (value: string) => {
  setQuery(value);
  setShowSuggestions(Boolean(value.trim()));
};
  const [showAll, setShowAll] = useState(false);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [view, setView] = useState<ScreenView>('appointments');
  const [layout, setLayout] = useState<Layout>('list');
  const [addOpen, setAddOpen] = useState(false);
  const [walkInOpen, setWalkInOpen] = useState(false);

  const today = useMemo(() => new Date(), []);
  const todays = useMemo(() => items.filter((a) => a.dayOffset === 0), [items]);
  const viewOptions = [
    { key: 'appointments' as const, label: 'Appointments' },
    { key: 'queue' as const, label: 'Live Queue', badge: countWaiting(todays) },
  ];

  // Scope appointments by date and staff before applying status and search.
  const scoped = useMemo(
    () =>
      items.filter(
        (a) => (day === 'all' || a.dayOffset === Number(day)) && (staff === 'all' || a.staff === staff),
      ),
    [items, day, staff],
  );

 const list = useMemo(() => {
  const q = query.trim().toLowerCase();
  const qd = digits(query);
  return scoped
    .filter((a) => matches(a, status))
    .filter(
      (a) => !q || a.customer.toLowerCase().includes(q) || (qd.length > 0 && digits(a.phone).includes(qd)),
    )
    .sort((a, b) => a.dayOffset - b.dayOffset || a.startMin - b.startMin);
}, [scoped, status, query]);

  // unique known customers (by phone) for search suggestions
const customers = useMemo(() => {
  const map = new Map<string, { name: string; phone: string }>();
  items.forEach((a) => {
    const key = digits(a.phone) || a.customer.toLowerCase();
    if (!map.has(key)) map.set(key, { name: a.customer, phone: a.phone });
  });
  return [...map.values()];
}, [items]);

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
  return customers
    .filter((customer) => rank(customer) < 3)
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
    .slice(0, 5);
}, [customers, query, showSuggestions]);
  // changing a filter starts again with the short list
  useEffect(() => setShowAll(false), [status, staff, day, query]);
  const visible = showAll ? list : list.slice(0, PREVIEW);
  // the calendar shows one day: the picked date, or today when "All dates" is picked
  const calendarList = list.filter((a) => a.dayOffset === (day === 'all' ? 0 : Number(day)));

  const change = (id: string, next: AppointmentStatus) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStatus(id, next);
  };

  const onAction = (action: CardAction, a: Appointment) => {
    if (action === 'confirm') {
      change(a.id, 'confirmed');
      return;
    }
    const d = DIALOGS[action];
    setDialog({
      title: d.title,
      message: d.message(a),
      confirmLabel: d.confirmLabel,
      cancelLabel: d.cancelLabel,
      onConfirm: () => {
        change(a.id, d.next);
        setDialog(null);
      },
    });
  };

  const dateLine = `${WEEKDAY_FULL[today.getDay()].slice(0, 3)}, ${today.getDate()} ${MONTH_SHORT[today.getMonth()]} ${today.getFullYear()}`.toUpperCase();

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
            {/* profile button sits in the header row so the Add button fits beside the title */}
            <View style={styles.avatarSlot}>
              <StaffAvatar initials={receptionist.initials} />
            </View>
          </View>
          <Text style={styles.eyebrow}>{dateLine}</Text>
          <View style={styles.titleRow}>
            <View style={styles.titleBox}>
              <GradientText colors={t.headingGradient} style={styles.title}>
                {view === 'queue' ? 'Live Queue' : 'Appointments'}
              </GradientText>
            </View>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={view === 'queue' ? 'Add walk-in' : 'Add appointment'}
              onPress={() => (view === 'queue' ? setWalkInOpen(true) : setAddOpen(true))}
              style={styles.addWrap}
            >
              <LinearGradient
  colors={t.mode === 'dark' ? ['#FFFFFF', '#FFFFFF'] : t.mode === 'light' ? ['#000000', '#000000'] : gradients.button}
  start={{ x: 0, y: 0.5 }}
  end={{ x: 1, y: 0.5 }}
  style={styles.add}
>
                <Feather name="plus" size={16} color={t.mode === 'dark' ? '#000000' : brand.white} />
                <Text style={styles.addText}>{view === 'queue' ? 'Walk-in' : 'Add'}</Text>
              </LinearGradient>
            </PressableScale>
          </View>
        </FadeInView>

        <FadeInView delay={40} style={styles.block}>
          <SegmentedToggle options={viewOptions} value={view} onChange={setView} />
        </FadeInView>

        {view === 'queue' ? (
          <LiveQueueView appointments={todays} />
        ) : (
          <>
        <FadeInView delay={120} style={styles.block}>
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
      <PressableScale
        key={digits(phone) || name.toLowerCase()}
        accessibilityRole="button"
        accessibilityLabel={phone ? `${name}, ${phone}` : name}
        style={[styles.suggestionRow, index > 0 && styles.suggestionDivider]}
        onPress={() => {
          const duplicateName = customers.filter((c) => c.name.toLowerCase() === name.toLowerCase()).length > 1;
          setQuery(duplicateName && digits(phone) ? digits(phone) : name);
          setShowSuggestions(false);
          Keyboard.dismiss();
        }}
      >
        <Feather name="user" size={16} color={t.textMuted} />
        <Text numberOfLines={1} style={styles.suggestionName}>{name}</Text>
        {Boolean(phone) && <Text style={styles.suggestionPhone}>{phone}</Text>}
      </PressableScale>
    ))}
  </View>
)}
          <View style={styles.chipRow}>
            <FilterDropdown label={STAFF_OPTIONS.find((o) => o.key === staff)!.label} options={STAFF_OPTIONS} value={staff} onSelect={setStaff} />
            <FilterDropdown
              label={STATUS_OPTIONS.find((o) => o.key === status)!.label}
              options={STATUS_OPTIONS}
              value={status}
              onSelect={(k) => setStatusFilter(k as StatusFilter)}
            />
          </View>
        </FadeInView>

        <FadeInView delay={180} style={styles.block}>
          <DateStrip value={day} onChange={setDay} />
        </FadeInView>

        <FadeInView delay={210} style={styles.block}>
          <SegmentedToggle options={LAYOUT_OPTIONS} value={layout} onChange={setLayout} />
        </FadeInView>

        <FadeInView delay={240} style={styles.block}>
          <View style={styles.sectionRow}>
            <GradientText colors={t.headingGradient} style={styles.section}>Staff queue</GradientText>
          </View>
          <StaffQueue
  appointments={scoped}
  employees={catalog.employees}
/>
        </FadeInView>

        {layout === 'list' ? (
          <>
        <View style={[styles.sectionRow, styles.block]}>
          <GradientText colors={t.headingGradient} style={styles.section}>Appointment list</GradientText>
          <Text style={styles.count}>
            {list.length} {list.length === 1 ? 'appointment' : 'appointments'}
          </Text>
        </View>

        {list.length === 0 ? (
          <Text style={styles.empty}>No appointments match these filters</Text>
        ) : (
          <>
            {visible.map((a, i) => (
              <FadeInView
                key={a.id}
                delay={Math.min(showAll ? Math.max(i - PREVIEW, 0) : i, 6) * 70}
              >
                <AppointmentCard appointment={a} onAction={onAction} />
              </FadeInView>
            ))}
            {list.length > PREVIEW && (
              <LoadMoreButton
                remaining={list.length - PREVIEW}
                expanded={showAll}
                onPress={() => setShowAll((v) => !v)}
              />
            )}
          </>
        )}
          </>
        ) : (
          <>
        <View style={[styles.sectionRow, styles.block]}>
          <Text style={styles.section}>Day calendar</Text>
          <Text style={styles.count}>
            {calendarList.length} {calendarList.length === 1 ? 'appointment' : 'appointments'}
          </Text>
        </View>
        <DayCalendar appointments={calendarList} />
          </>
        )}
          </>
        )}
      </ScrollView>

      <ConfirmDialog dialog={dialog} onClose={() => setDialog(null)} />
      <AddAppointmentSheet
  visible={addOpen}
  items={items}
  catalog={catalog}
  initialDay={day === 'all' ? 0 : Number(day)}
  onClose={() => setAddOpen(false)}
  onSave={saveAppointment}
/>

<WalkInSheet
  visible={walkInOpen}
  items={items}
  catalog={catalog}
  onClose={() => setWalkInOpen(false)}
  onSave={saveWalkIn}
/>
    </View>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    scroll: { paddingHorizontal: spacing.md, paddingBottom: 140 },
    block: { marginTop: spacing.md },
    eyebrow: {
      fontFamily: fonts.sans,
      fontSize: 11,
      letterSpacing: 2,
      color: t.textMuted,
      marginTop: spacing.md,
    },
    avatarSlot: { position: 'absolute', right: 0, top: 6 },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    addWrap: { borderRadius: 22, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)' },
add: { height: 40, paddingHorizontal: 18, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
addText: { fontFamily: fonts.sansBold, fontSize: 13, color: t.mode === 'dark' ? '#000000' : brand.white },
    titleBox: { flex: 1 },
    title: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 46 },
    
    
    chipRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
    sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
    section: { fontFamily: fonts.heading, fontSize: 24, color: t.text, marginBottom: 6 },
    count: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted },
    empty: {
      fontFamily: fonts.sans,
      fontSize: 14,
      color: t.textMuted,
      textAlign: 'center',
      marginTop: spacing.xl,
    },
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
  });
