import React, { useEffect, useMemo, useState } from 'react';
import { Alert, View, Text, ScrollView, StyleSheet, StatusBar, LayoutAnimation } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, fonts, gradients, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { GradientText } from '@/shared/components/GradientText';
import { WorkspaceHeader } from '@/shared/components/WorkspaceHeader';
import { PillRow } from '@/shared/components/PillRow';
import { PressableScale } from '@/shared/components/PressableScale';
import { SearchField } from '@/shared/components/SearchField';
import { FadeInView } from '@/shared/components/FadeInView';
import { LoadMoreButton } from '@/shared/components/LoadMoreButton';
import { StaffAvatar } from '@/features/staff/components/StaffAvatar';
import { FilterDropdown } from '@/features/staff/components/FilterDropdown';
import { receptionist, STAFF_NAMES } from '@/features/appointments/mock';
import type { ReceptionTabParamList } from '@/navigation/types';
import { CustomerCard } from '../components/CustomerCard';
import { CustomerProfileSheet } from '../components/CustomerProfileSheet';
import { CustomerFormSheet } from '../components/CustomerFormSheet';
import { SendReminderSheet } from '../components/SendReminderSheet';
import { useCustomers } from '../useCustomers';
import { STATUS_LABEL, type Customer, type CustomerStatus } from '../mock';

const PREVIEW = 3; // customers shown before "Load more"

type Quick = 'all' | 'recent' | 'upcoming';

const STAFF_OPTIONS = [{ key: 'all', label: 'All staff' }, ...STAFF_NAMES.map((n) => ({ key: n, label: n }))];
const STATUS_OPTIONS = [
  { key: 'all', label: 'All statuses' },
  ...(['active', 'new', 'vip', 'inactive'] as CustomerStatus[]).map((s) => ({ key: s, label: STATUS_LABEL[s][0] + STATUS_LABEL[s].slice(1).toLowerCase() })),
];

const digits = (s: string) => s.replace(/\D/g, '');

export function ReceptionCustomersScreen() {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BottomTabNavigationProp<ReceptionTabParamList>>();
  const { items, add, update } = useCustomers();

  const [query, setQuery] = useState('');
  const [quick, setQuick] = useState<Quick>('all');
  const [staff, setStaff] = useState('all');
  const [status, setStatus] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<string[]>([]); // kept while filters change
  const [openId, setOpenId] = useState<string | null>(null);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [form, setForm] = useState<{ open: boolean; customer: Customer | null }>({ open: false, customer: null });

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qd = digits(query);
    return items.filter((c) => {
      if (q && !c.name.toLowerCase().includes(q) && !(qd.length > 0 && digits(c.phone).includes(qd))) return false;
      if (quick === 'recent' && !(c.lastVisitDaysAgo !== null && c.lastVisitDaysAgo <= 30)) return false;
      if (quick === 'upcoming' && !c.nextAppointment) return false;
      if (staff !== 'all' && c.staff !== staff) return false;
      if (status !== 'all' && c.status !== status) return false;
      return true;
    });
  }, [items, query, quick, staff, status]);

  // a new filter starts again with the short list
  useEffect(() => setShowAll(false), [query, quick, staff, status]);
  const visible = showAll ? list : list.slice(0, PREVIEW);
  const opened = items.find((c) => c.id === openId) ?? null;

  const pills: { key: Quick; label: string }[] = [
    { key: 'all', label: `All ${items.length}` },
    { key: 'recent', label: 'Recent customers' },
    { key: 'upcoming', label: 'Upcoming appointments' },
  ];

  const toggleMore = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowAll((v) => !v);
  };

  const remind = (c: Customer) =>
    Alert.alert(
      c.nextAppointment ? 'Reminder sent' : 'Nothing to remind',
      c.nextAppointment ? `${c.name} will get a reminder for ${c.nextAppointment}.` : `${c.name} has no upcoming appointment.`,
    );

  // The message goes to the ticked customers, or to everyone shown (after filters) when nothing is ticked.
  const allShownOn = list.length > 0 && list.every((c) => selected.includes(c.id));
  const hiddenSelected = selected.filter((id) => !list.some((c) => c.id === id)).length;
  const pool = selected.length > 0 ? items.filter((c) => selected.includes(c.id)) : list;

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const toggleAllShown = () => {
    const ids = list.map((c) => c.id);
    setSelected((s) => (allShownOn ? s.filter((id) => !ids.includes(id)) : Array.from(new Set([...s, ...ids]))));
  };

  // connect your real send (SMS / WhatsApp / API) here
  const sendMessage = (to: Customer[], message: string) => {
    Alert.alert('Message sent', `Sent to ${to.length} customer${to.length === 1 ? '' : 's'}.`);
    setSelected([]);
  };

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
          <Text style={styles.eyebrow}>SHARED CUSTOMER DATABASE</Text>
          <View style={styles.titleRow}>
            <View style={styles.titleBox}>
              <GradientText colors={t.headingGradient} style={styles.title}>Customers</GradientText>
            </View>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Add customer"
              onPress={() => setForm({ open: true, customer: null })}
              style={styles.addWrap}
            >
              <LinearGradient colors={gradients.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.add}>
                <Feather name="plus" size={16} color={brand.white} />
                <Text style={styles.addText}>Add</Text>
              </LinearGradient>
            </PressableScale>
          </View>
          <Text style={styles.subtitle}>{items.length} total customers · shared across all employees</Text>
        </FadeInView>

        <FadeInView delay={60} style={styles.block}>
          <SearchField value={query} onChangeText={setQuery} placeholder="Search by customer name or phone number" />
        </FadeInView>

        <FadeInView delay={100} style={styles.block}>
          <PillRow options={pills} value={quick} onChange={setQuick} />
          <View style={styles.chipRow}>
            <FilterDropdown label={STAFF_OPTIONS.find((o) => o.key === staff)!.label} options={STAFF_OPTIONS} value={staff} onSelect={setStaff} />
            <FilterDropdown label={STATUS_OPTIONS.find((o) => o.key === status)!.label} options={STATUS_OPTIONS} value={status} onSelect={setStatus} />
          </View>
        </FadeInView>

        <View style={[styles.dirRow, styles.block]}>
          <View style={styles.flex}>
            <Text style={styles.section}>Customer List</Text>
          </View>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Send reminder"
            onPress={() => setReminderOpen(true)}
            style={styles.remindBtn}
          >
            <Feather name="bell" size={15} color={t.accent} />
            <Text style={styles.remindText}>Send reminder</Text>
          </PressableScale>
        </View>

        {/* select all shown + how many will get the message */}
        <View style={styles.selectRow}>
          <PressableScale
            accessibilityRole="checkbox"
            accessibilityState={{ checked: allShownOn, disabled: list.length === 0 }}
            accessibilityLabel="Select all shown customers"
            disabled={list.length === 0}
            hitSlop={8}
            onPress={toggleAllShown}
            style={styles.selectAll}
          >
            <View style={[styles.box, allShownOn && styles.boxOn, list.length === 0 && styles.boxOff]}>
              {allShownOn && <Feather name="check" size={14} color={brand.white} />}
            </View>
            <Text style={styles.selectText}>Select all shown</Text>
          </PressableScale>
          {selected.length > 0 ? (
            <PressableScale accessibilityRole="button" hitSlop={8} onPress={() => setSelected([])}>
              <Text style={styles.link}>
                {selected.length} selected{hiddenSelected > 0 ? ` (${hiddenSelected} hidden by filters)` : ''} · Clear
              </Text>
            </PressableScale>
          ) : (
            <Text style={styles.hint}>Sends to all {list.length} shown</Text>
          )}
        </View>

        {list.length === 0 ? (
          <Text style={styles.empty}>No customers match these filters</Text>
        ) : (
          <>
            {visible.map((c, i) => (
              <FadeInView key={c.id} delay={Math.min(showAll ? Math.max(i - PREVIEW, 0) : i, 6) * 70}>
                <View style={styles.pickRow}>
                  <PressableScale
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected.includes(c.id) }}
                    accessibilityLabel={`Select ${c.name}`}
                    hitSlop={8}
                    onPress={() => toggle(c.id)}
                    style={[styles.box, selected.includes(c.id) && styles.boxOn]}
                  >
                    {selected.includes(c.id) && <Feather name="check" size={14} color={brand.white} />}
                  </PressableScale>
                  <View style={styles.flex}>
                    <CustomerCard customer={c} onOpen={() => setOpenId(c.id)} />
                  </View>
                </View>
              </FadeInView>
            ))}
            {list.length > PREVIEW && (
              <LoadMoreButton remaining={list.length - PREVIEW} expanded={showAll} onPress={toggleMore} />
            )}
          </>
        )}
      </ScrollView>

      <CustomerProfileSheet
        customer={opened}
        onClose={() => setOpenId(null)}
        onBook={() => { setOpenId(null); navigation.navigate('Appointments'); }}
        onBill={() => { setOpenId(null); navigation.navigate('Billing'); }}
        onEdit={(c) => { setOpenId(null); setForm({ open: true, customer: c }); }}
        onRemind={remind}
      />
      <CustomerFormSheet
        visible={form.open}
        customer={form.customer}
        all={items}
        onClose={() => setForm((f) => ({ ...f, open: false }))}
        onSave={(data, id) => (id ? update(id, data) : add(data))}
      />
      <SendReminderSheet
        visible={reminderOpen}
        customers={pool}
        onClose={() => setReminderOpen(false)}
        onSend={sendMessage}
      />
    </View>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    scroll: { paddingHorizontal: spacing.md, paddingBottom: 140 },
    block: { marginTop: spacing.md },
    flex: { flex: 1 },
    pickRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    selectRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 4 },
    selectAll: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    selectText: { fontFamily: fonts.sansMedium, fontSize: 13, color: t.text },
    box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: t.outline, alignItems: 'center', justifyContent: 'center' },
    boxOn: { backgroundColor: brand.purple, borderColor: brand.purple },
    boxOff: { opacity: 0.3 },
    link: { fontFamily: fonts.sansBold, fontSize: 12, color: t.accent },
    hint: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted },
    dirRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    remindBtn: { height: 38, paddingHorizontal: 12, borderRadius: 19, flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1.5, borderColor: t.accent, backgroundColor: t.surface },
    remindText: { fontFamily: fonts.sansBold, fontSize: 12, color: t.accent },
    avatarSlot: { position: 'absolute', right: 0, top: 6 },
    eyebrow: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 2, color: t.textMuted, marginTop: spacing.md },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    titleBox: { flex: 1 },
    title: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 46 },
    addWrap: { borderRadius: 22, boxShadow: '0px 8px 18px rgba(104, 51, 124, 0.3)' },
    add: { height: 44, paddingHorizontal: 18, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
    addText: { fontFamily: fonts.sansBold, fontSize: 14, color: brand.white },
    subtitle: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted, marginTop: 2 },
    chipRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
    section: { fontFamily: fonts.heading, fontSize: 24, color: t.text, marginBottom: 6 },
    empty: { fontFamily: fonts.sans, fontSize: 14, color: t.textMuted, textAlign: 'center', marginTop: spacing.xl },
  });