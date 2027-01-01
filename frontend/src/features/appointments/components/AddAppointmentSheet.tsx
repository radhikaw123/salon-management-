import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { View, Alert, Text, ScrollView, StyleSheet, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { brand, gradients, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { SheetHeader, sheetContent } from '@/shared/components/SheetParts';
import { SearchField } from '@/shared/components/SearchField';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import { DateStrip } from './DateStrip';
import { Feather } from '@expo/vector-icons';
import { Section, FieldInput, ServicePicker , StaffPicker } from './BookingParts';
import { formatClock } from '../format';
import { isSlotFree } from '../useAppointments';
import { OPEN_MIN, CLOSE_MIN } from '../catalog';
import type { Appointment } from '../mock';
import type { AppointmentServiceItem } from '../appointments.service';
import type {
  AppointmentCatalog,
  AppointmentCustomer,
} from '../appointments.service';

export type BookingData = {
  customerId: string;
  serviceId: string;
  staffId: string;
  startTime: string;
  source: 'APP' | 'WALK_IN';
  notes?: string;
};

type Props = {
  visible: boolean;
  items: Appointment[];
  catalog: AppointmentCatalog;
  initialDay: number;
  onClose: () => void;
  onSave: (data: BookingData) => Promise<void>;
};

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);
const digits = (s: string) => s.replace(/\D/g, '');

// Booking form: customer, service, employee, date and time, notes.
// Busy employees and overlapping times are disabled, so double booking is not possible.
export function AddAppointmentSheet({
  visible,
  items,
  catalog,
  initialDay,
  onClose,
  onSave,
}: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const dark = t.mode === 'dark';

  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<AppointmentCustomer | null>(null);
  const [newMode, setNewMode] = useState(false);
  const [newName, setNewName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [service, setService] = useState<AppointmentServiceItem | null>(null);
  const [open, setOpen] = useState(false);
  const [staff, setStaff] = useState<string | null>(null);
  const [day, setDay] = useState(1);
  const [start, setStart] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [special, setSpecial] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setQuery(''); setPicked(null); setNewMode(false); setNewName(''); setPhone('');
    setCategory(null); setService(null); setStaff(null); setOpen(false);
setDay(Math.max(1, initialDay));
setStart(null);
    setNotes(''); setSpecial(''); setRemarks(''); setError('');
  }, [visible, initialDay]);

  const matches = useMemo(() => {
  const q = query.trim().toLowerCase();
  const qd = digits(query);

  return catalog.customers.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      (qd.length > 0 && digits(c.phone).includes(qd)),
  ).slice(0, 4);
}, [query, catalog.customers]);

  const duration = service?.durationMins ?? 0;
  const isFutureSlot = (offset: number, minute: number) => {
    const now = new Date();
    const slot = new Date(now);
    slot.setDate(slot.getDate() + offset);
    slot.setHours(Math.floor(minute / 60), minute % 60, 0, 0);
    return slot.getTime() > now.getTime();
  };

  const slots = useMemo(() => {
    const list: number[] = [];
    for (let m = OPEN_MIN; duration > 0 && m + duration <= CLOSE_MIN; m += 30) list.push(m);
    return list;
  }, [duration]);

  const freeCount = (name: string) => slots.filter((m) => isFutureSlot(day, m) && isSlotFree(items, name, day, m, duration)).length;

  const pickCustomer = (c: AppointmentCustomer) => {
  setPicked(c);
  setPhone(c.phone);
  setNewMode(false);
  setQuery('');
};

  const save = async () => {
  if (newMode || !picked) {
    return setError('Please select an existing customer.');
  }

  if (!service) return setError('Select a service.');
  if (!staff) return setError('Select an available employee.');
  if (start === null) return setError('Select a free time slot.');

const selectedService = catalog.services.find(
  (item) => item.id === service.id,
);

  const selectedStaff = catalog.employees.find(
    (employee) => employee.name === staff,
  );

  if (!selectedService) {
  Alert.alert('Error', 'Selected service is no longer available.');
  return;
}
  if (!selectedStaff) {
    return setError('Please select a valid employee.');
  }

  if (
    selectedService.assignedStaffIds.length > 0 &&
    !selectedService.assignedStaffIds.includes(selectedStaff.id)
  ) {
    return setError('This employee is not assigned to the selected service.');
  }

 if (!isFutureSlot(day, start) || !isSlotFree(items, staff, day, start, duration)) {
    return setError('That slot is no longer available. Choose another time.');
  }

  const appointmentDate = new Date();
  appointmentDate.setDate(appointmentDate.getDate() + day);
  appointmentDate.setHours(
    Math.floor(start / 60),
    start % 60,
    0,
    0,
  );

  const extra = [notes, special, remarks]
    .map((x) => x.trim())
    .filter(Boolean)
    .join(' | ');

  try {
    await onSave({
      customerId: picked.id,
      serviceId: selectedService.id,
      staffId: selectedStaff.id,
      startTime: appointmentDate.toISOString(),
      source: 'APP',
      notes: extra || undefined,
    });

    onClose();
  } catch {
    setError('Unable to save appointment. Please try again.');
  }
};

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardArea}
      >
      <View style={styles.header}>
  <View style={styles.flex}>
    <Text style={styles.title}>Add appointment</Text>
    <Text style={styles.subtitle}>NEW BOOKING</Text>
  </View>
  <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
    <Feather name="x" size={22} color={t.text} />
  </Pressable>
</View>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="none"
        contentContainerStyle={sheetContent}
      >
        <Section n={1} title="CUSTOMER DETAILS">
          {picked ? (
            <View style={styles.pickedRow}>
              <View style={styles.cAvatar}><Text style={styles.cAvatarText}>{initials(picked.name)}</Text></View>
              <View style={styles.flex}>
                <Text style={styles.cName}>{picked.name}</Text>
                <Text style={styles.cPhone}>{picked.phone}</Text>
              </View>
              <PressableScale accessibilityRole="button" hitSlop={10} onPress={() => { setPicked(null); setPhone(''); }}>
                <Text style={styles.link}>Change</Text>
              </PressableScale>
            </View>
          ) : (
            !newMode && (
              <>
                <SearchField value={query} onChangeText={setQuery} placeholder="Search by name or phone number" />
                <Text style={styles.tiny}>{query.trim() ? 'MATCHES' : 'RECENT CUSTOMERS'}</Text>
                {matches.length === 0 && <Text style={styles.note}>No match. Use “Add new customer”.</Text>}
                {matches.map((c) => (
                  <PressableScale key={c.name} accessibilityRole="button" onPress={() => pickCustomer(c)} style={styles.cRow}>
                    <View style={styles.cAvatar}><Text style={styles.cAvatarText}>{initials(c.name)}</Text></View>
                    <View style={styles.flex}>
                      <Text style={styles.cName}>{c.name}</Text>
                      <Text style={styles.cPhone}>{c.phone}</Text>
                    </View>
                  </PressableScale>
                ))}
              </>
            )
          )}

          {!picked && (
            <PressableScale accessibilityRole="button" onPress={() => setNewMode((v) => !v)}>
              <Text style={styles.link}>{newMode ? '← Search existing customers' : '+ Add new customer'}</Text>
            </PressableScale>
          )}
          {newMode && <FieldInput style={styles.field}  placeholder="New customer full name" value={newName} onChangeText={setNewName} />}
          <FieldInput style={styles.field} placeholder="Customer phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        </Section>

        <Section n={2} title="SERVICE SELECTION">
          <ServicePicker
  category={category}
  service={service}
  services={catalog.services}
  onCategory={(value) => {
    setCategory(value);
    setService(null);
    setStaff(null);
  }}
  onService={(value) => {
    setService(value);
    setStaff(null);
  }}
/>
        </Section>

        <Section n={3} title="STAFF SELECTION">
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} style={styles.select} onPress={() => setOpen(!open)}>
            <Text style={styles.name}>{staff ?? 'Select employee'}</Text>
            <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={t.text} />
          </Pressable>

          {open && (
            <View style={styles.list}>
             {catalog.employees
  .filter((s) => s.role === 'STAFF')
  .map((s) => {
  const availableSlots = freeCount(s.name);

  return (
    <Pressable
      key={s.id}
      style={[styles.option, staff === s.name && styles.selected]}
      onPress={() => {
        setStaff(s.name);
        setOpen(false);
        setError('');
      }}
    >
      <Text style={styles.name}>
        {s.name} · {s.role}
      </Text>

      <Text style={styles.meta}>
        {!service
          ? 'Select a service first'
          : availableSlots === 0
            ? 'Fully booked'
            : `Available · ${availableSlots} slots`}
      </Text>
    </Pressable>
  );
})}
            </View>
          )}
        </Section>

        <Section n={4} title="APPOINTMENT SCHEDULING">
         <DateStrip
  hideAll
  startFromTomorrow
  value={String(day)}
  onChange={(k) => {
    setDay(Number(k));
    setStart(null);
  }}
/>
        
          {staff && service ? (
            <View style={styles.slots}>
              {slots.map((m) => {
                const free = isFutureSlot(day, m) && isSlotFree(items, staff, day, m, duration);
                const on = free && m === start;
                return (
                  <PressableScale
                    key={m}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on, disabled: !free }}
                    disabled={!free}
                    onPress={() => setStart(m)}
                    style={[styles.slot, on && styles.slotOn, !free && styles.slotOff]}
                  >
                    {on && <LinearGradient colors={gradients.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.slotGradient} />}
                    <Text style={[styles.slotText, on && styles.slotTextOn, !free && styles.slotTextOff]}>{formatClock(m)}</Text>
                  </PressableScale>
                );
              })}
            </View>
          ) : (
            <Text style={styles.note}>Select a service and staff member to view time slots.</Text>
          )}
        </Section>

        <Section n={5} title="ADDITIONAL INFORMATION">
          <FieldInput style={styles.field} multiline placeholder="Customer notes" value={notes} onChangeText={setNotes} />
          <FieldInput style={styles.field} multiline placeholder="Special requirements" value={special} onChangeText={setSpecial} />
          <FieldInput style={styles.field} multiline placeholder="Booking remarks" value={remarks} onChangeText={setRemarks} />
        </Section>
      </ScrollView>

      <View style={styles.footer}>
        {error !== '' && <Text style={styles.error}>{error}</Text>}
       {dark ? (
  <PressableScale accessibilityRole="button" onPress={save} style={styles.whiteBtn}>
    <Text style={styles.whiteBtnText}>Confirm Appointment</Text>
  </PressableScale>
) : (
  <GradientButton title="Confirm Appointment" onPress={save} />
)}
        <View style={styles.footRow}>
          <PressableScale accessibilityRole="button" onPress={save} style={[styles.outline, styles.flex]}>
            <Text style={styles.outlineText}>Save as Pending</Text>
          </PressableScale>
          <PressableScale accessibilityRole="button" onPress={onClose} style={[styles.outline, styles.flex]}>
            <Text style={styles.outlineText}>Cancel</Text>
          </PressableScale>
        </View>
      </View>
      </KeyboardAvoidingView>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const rose = color ? brand.rose : t.textMuted;
  const border = color ? brand.purple : t.outline;
  const fieldBg = color ? t.bg : t.accentSoft;
  return StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 2 },
title: { fontFamily: fonts.heading, fontSize: 32, color: t.text },
subtitle: { fontFamily: fonts.sans, fontSize: 12, color: color ? brand.rose : t.text, marginTop: 8 },
close: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: t.card, boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.18)' },
content: { paddingTop: 18, paddingBottom: 8, gap: 18 },
    flex: { flex: 1 },
    keyboardArea: { flexShrink: 1, minHeight: 0 },
    scroll: { flexShrink: 1, minHeight: 0 },
    note: { fontFamily: fonts.sans, fontSize: 13, color: rose },
tiny: { fontFamily: fonts.sans, fontSize: 10.5, letterSpacing: 1.5, color: rose },
link: { fontFamily: fonts.sansBold, fontSize: 13, color: rose },
pickedRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: fieldBg, borderWidth: color ? 0 : 1, borderColor: t.divider },
    cRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
    cAvatar: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: color ? brand.purple : t.text },
cAvatarText: { fontFamily: fonts.heading, fontSize: 15, color: color ? brand.white : t.bg },

cName: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    cPhone: { fontFamily: fonts.sans, fontSize: 12, color: rose },
   select: {
  flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  height: 44, paddingHorizontal: 12, borderRadius: 14, backgroundColor: fieldBg,
  borderWidth: color ? 0 : 1, borderColor: t.divider,
},
list: { borderRadius: 14, backgroundColor: fieldBg, overflow: 'hidden', borderWidth: color ? 0 : 1, borderColor: t.divider },
    option: { padding: 12, gap: 2 },
    selected: { backgroundColor: t.accentSoft },
    name: { fontFamily: fonts.sansMedium, fontSize: 13, color: t.text },
    meta: { fontFamily: fonts.sans, fontSize: 11, color: t.textMuted },
    slotGradient: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 11 },
    slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    slot: { width: '22.5%', height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg, borderWidth: 1, borderColor: border },
slotOn: { backgroundColor: color ? brand.purple : t.text, borderColor: 'transparent' },
slotOff: { backgroundColor: t.divider, borderColor: 'transparent', opacity: 0.6 },
slotText: { fontFamily: fonts.sansMedium, fontSize: 11.5, color: rose },
slotTextOn: { color: brand.white },
slotTextOff: { color: rose, textDecorationLine: 'line-through' },
footer: { paddingTop: 10, gap: 12 },
    footRow: { flexDirection: 'row', gap: 10 },
  outline: {
  height: 46,
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 16,
  borderWidth: 1,
  borderColor: border,
  backgroundColor: color ? '#FDF3E7' : t.bg,
},
outlineText: { fontFamily: fonts.sansBold, fontSize: 14, color: color ? brand.purple : t.text },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger },
    field: color
  ? {}
  : {
      backgroundColor: t.mode === 'dark' ? 'rgba(255,255,255,0.08)' : '#F3F3F4',
      borderWidth: 1,
      borderColor: t.mode === 'dark' ? 'rgba(255,255,255,0.18)' : t.divider,
    },
    whiteBtn: { height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
whiteBtnText: { fontFamily: fonts.sansBold, fontSize: 15, color: '#000000' },
  }); };
