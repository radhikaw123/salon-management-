import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, Alert, View, Text, TextInput, ScrollView, StyleSheet, StatusBar, LayoutAnimation } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { GradientText } from '@/shared/components/GradientText';
import { WorkspaceHeader } from '@/shared/components/WorkspaceHeader';

import { PressableScale } from '@/shared/components/PressableScale';
import { SearchField } from '@/shared/components/SearchField';
import { FadeInView } from '@/shared/components/FadeInView';
import { LoadMoreButton } from '@/shared/components/LoadMoreButton';
import { StaffAvatar } from '@/features/staff/components/StaffAvatar';
import { FilterDropdown } from '@/features/staff/components/FilterDropdown';
import { receptionist } from '@/features/appointments/mock';
import type { ReceptionTabParamList } from '@/navigation/types';
import { CustomerCard } from '../components/CustomerCard';
import { CustomerProfileSheet } from '../components/CustomerProfileSheet';
import { CustomerFormSheet } from '../components/CustomerFormSheet';
import { SendReminderSheet } from '../components/SendReminderSheet';
import { useCustomers } from '../useCustomers';
import { STATUS_LABEL, type Customer, type CustomerStatus } from '../mock';

const PREVIEW = 3; // customers shown before "Load more"

type Quick = 'all' | 'recent' | 'upcoming';


const STATUS_OPTIONS = [
  { key: 'all', label: 'All statuses' },
  ...(['active', 'new', 'vip', 'inactive'] as CustomerStatus[]).map((s) => ({ key: s, label: STATUS_LABEL[s][0] + STATUS_LABEL[s].slice(1).toLowerCase() })),
];

const digits = (s: string) => s.replace(/\D/g, '');

export function ReceptionCustomersScreen() {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const dark = t.mode === 'dark';
const fill = (dark ? ['#FFFFFF', '#FFFFFF'] : t.buttonGradient) as unknown as readonly [string, string, ...string[]];
const onFill = dark ? '#000000' : t.buttonText;
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BottomTabNavigationProp<ReceptionTabParamList>>();
 const {
  items,
  employees,
  loading,
  error,
  add,
  update,
} = useCustomers();

const STAFF_OPTIONS = useMemo(
  () => [
    { key: 'all', label: 'All staff' },
    ...employees.map((employee) => ({
      key: employee.id,
      label: employee.name,
    })),
  ],
  [employees]
);

 const [query, setQuery] = useState('');
const [showSuggestions, setShowSuggestions] = useState(false);
const changeQuery = (value: string) => {
  setQuery(value);
  setShowSuggestions(Boolean(value.trim()));
};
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
      if (staff !== 'all' && c.staffId !== staff) return false;
      if (status !== 'all' && c.status !== status) return false;
      return true;
    });
  }, [items, query, quick, staff, status]);
  const customers = useMemo(() => {
  const map = new Map<string, { name: string; phone: string }>();
  items.forEach((c) => {
    const key = digits(c.phone) || c.name.toLowerCase();
    if (!map.has(key)) map.set(key, { name: c.name, phone: c.phone });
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

  // a new filter starts again with the short list
  useEffect(() => setShowAll(false), [query, quick, staff, status]);
  const visible = showAll ? list : list.slice(0, PREVIEW);
  const opened = items.find((c) => c.id === openId) ?? null;

  const pills: { key: Quick; label: string }[] = [
  { key: 'all', label: `All (${items.length})` },
  { key: 'recent', label: 'Recent\ncustomers' },
  { key: 'upcoming', label: 'Upcoming\nappointments' },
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
               <LinearGradient colors={fill} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.add}>
  <Feather name="plus" size={16} color={onFill} />
  <Text style={styles.addText}>Add</Text>
</LinearGradient>
            </PressableScale>
          </View>
          <Text style={styles.subtitle}>{items.length} total customers · shared across all employees</Text>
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
        </FadeInView>

        <FadeInView delay={100} style={styles.block}>
          <View style={styles.pillRow}>
  {pills.map((p) => {
    const active = quick === p.key;
    return (
      <PressableScale
        key={p.key}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => setQuick(p.key)}
        style={[styles.pill, active && styles.pillActive]}
      >
        {active && (
          <LinearGradient
  colors={fill}
  start={{ x: 0, y: 0.5 }}
  end={{ x: 1, y: 0.5 }}
  style={[StyleSheet.absoluteFill, { borderRadius: 20 }]}
/>
        )}
        <Text style={[styles.pillText, active && styles.pillTextActive]}>
          {p.label}
        </Text>
      </PressableScale>
    );
  })}
</View>
<View style={styles.chipRow}>
            <FilterDropdown
              label={STAFF_OPTIONS.find((o) => o.key === staff)!.label}
              options={STAFF_OPTIONS}
              value={staff}
              onSelect={setStaff}
            />
            <FilterDropdown
              label={STATUS_OPTIONS.find((o) => o.key === status)!.label}
              options={STATUS_OPTIONS}
              value={status}
              onSelect={setStatus}
            />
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
                        <Feather name="bell" size={15} color={t.text} />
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
              {allShownOn && <Feather name="check" size={14} color={onFill} />}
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

        {loading ? (
  <Text style={styles.empty}>Loading customers...</Text>
) : error ? (
  <Text style={styles.empty}>{error}</Text>
) : list.length === 0 ? (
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
                    {selected.includes(c.id) && <Feather name="check" size={14} color={onFill} />}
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
  onClose={() => setForm(f => ({ ...f, open: false }))}
  onSave={async (data, id) => {
  if (id) {
    await update(id, data);
  } else {
    await add(data);
  }
}}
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

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const rose = color ? brand.rose : t.textMuted;
  const border = color ? brand.purple : t.outline;
  const boxFill = color ? brand.purple : t.mode === 'dark' ? '#FFFFFF' : '#000000';
  return StyleSheet.create({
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
    chipRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },

    pillRow: { flexDirection: 'row', gap: 8 },
    pill: {
      flex: 1,
      minHeight: 42,
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: border,
      backgroundColor: t.card,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    pillActive: { borderWidth: 0, backgroundColor: 'transparent' },
    pillText: {
      fontFamily: fonts.sansMedium,
      fontSize: 11.5,
      lineHeight: 14,
      color: rose,
      textAlign: 'center',
    },
    pillTextActive: { fontFamily: fonts.sansBold, color: t.mode === 'dark' ? '#000000' : t.buttonText },
    root: { flex: 1, backgroundColor: t.bg },
    scroll: { paddingHorizontal: spacing.md, paddingBottom: 140 },
    block: { marginTop: spacing.md },
    flex: { flex: 1 },
    avatarSlot: { position: 'absolute', right: 0, top: 6 },

    eyebrow: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 2, color: t.text, marginTop: spacing.md },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    titleBox: { flex: 1 },
    title: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 46 },
    subtitle: { fontFamily: fonts.sans, fontSize: 13, color: t.text, marginTop: 2 },

    addWrap: { borderRadius: 22, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)' },
    add: { height: 40, paddingHorizontal: 18, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
    addText: { fontFamily: fonts.sansBold, fontSize: 13, color: t.mode === 'dark' ? '#000000' : t.buttonText },

    

    dirRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    section: { fontFamily: fonts.heading, fontSize: 24, color: t.text, marginBottom: 6 },
    remindBtn: { height: 36, paddingHorizontal: 14, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: border, backgroundColor: t.surface },
    remindText: { fontFamily: fonts.sansBold, fontSize: 11, color: t.text },

    selectRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 6, marginBottom: 4 },
    selectAll: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    selectText: { fontFamily: fonts.sansMedium, fontSize: 12, color: t.text },
    hint: { fontFamily: fonts.sans, fontSize: 11, color: rose },
    link: { fontFamily: fonts.sansBold, fontSize: 12, color: rose },

    pickRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    box: { width: 24, height: 24, borderRadius: 8, borderWidth: 1.5, borderColor: border, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' },
    boxOn: { backgroundColor: boxFill, borderColor: boxFill },
    boxOff: { opacity: 0.3 },

    empty: { fontFamily: fonts.sans, fontSize: 14, color: rose, textAlign: 'center', marginTop: spacing.xl },
  });
};