import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, type TextInputProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import type { AppointmentServiceItem } from '../appointments.service';

import { FieldInput, ServicePicker } from './BookingParts';
import { formatClock } from '../format';
import { isSlotFree } from '../useAppointments';
import { OPEN_MIN, CLOSE_MIN } from '../catalog';
import type { Appointment } from '../mock';
import type {
  AppointmentCatalog,
  AppointmentCustomer,
} from '../appointments.service';

import type { BookingData } from './AddAppointmentSheet';

type SuggestCustomer = { name: string; phone: string };

type Props = {
  visible: boolean;
  items: Appointment[];
  catalog: AppointmentCatalog;
  onClose: () => void;
  onSave: (data: BookingData) => Promise<void>;
};

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

const EMPTY_CUSTOMERS: SuggestCustomer[] = [];

export function WalkInSheet({
  visible,
  items,
  catalog,
  onClose,
  onSave,
}: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const dark = t.mode === 'dark';
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
const [picked, setPicked] = useState<AppointmentCustomer | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [service, setService] = useState<AppointmentServiceItem | null>(null);
  const [staff, setStaff] = useState<string | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setName(''); setPhone(''); setPicked(null); setCategory(null); setService(null);
    setStaff(null); setStart(null); setOpen(false); setError('');
  }, [visible]);

  // customers whose name matches what is typed; names that start with the typed letters come first
  const suggestions = useMemo(() => {
  const q = name.trim().toLowerCase();
  const qd = q.replace(/\D/g, '');

  if (!q || (picked && picked.name.toLowerCase() === q)) {
    return [];
  }

  return catalog.customers
    .filter(
      (c: AppointmentCustomer) =>
        c.name.toLowerCase().includes(q) ||
        (qd.length > 0 && c.phone.replace(/\D/g, '').includes(qd)),
    )
    .sort(
      (a: AppointmentCustomer, b: AppointmentCustomer) =>
        Number(b.name.toLowerCase().startsWith(q)) -
        Number(a.name.toLowerCase().startsWith(q)),
    )
    .slice(0, 4);
}, [name, catalog.customers, picked]);

const pickCustomer = (c: AppointmentCustomer) => {
  setPicked(c);
  setName(c.name);
  setPhone(c.phone);
  setError('');
};

  const today = useMemo(() => items.filter((a) => a.dayOffset === 0), [items]);

  // minutes a new customer would wait for this employee
  const wait = (n: string) => {
    const mine = today.filter((a) => a.staff === n);
    const serving = mine.find((a) => a.status === 'checked_in');
    const waiting = mine.filter((a) => a.status === 'pending' || a.status === 'confirmed');
    return { waiting: waiting.length, mins: (serving?.durationMin ?? 0) + waiting.reduce((s, a) => s + a.durationMin, 0), serving: !!serving };
  };

  const info = (n: string) => {
    const w = wait(n);
    return `${w.serving ? 'Serving' : w.waiting ? 'Waiting' : 'Available'} · ${w.waiting} waiting · ${w.mins ? `est. ~${w.mins} min` : 'no wait'}`;
  };

 const duration =
  service ? service.durationMins + service.bufferMins : 0;

  // every half hour of today that fits the service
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

  const firstFree = (n: string) => slots.find((m) => isFutureSlot(0, m) && isSlotFree(items, n, 0, m, duration)) ?? null;

  const pickStaff = (n: string) => {
    setStaff(n);
    setStart(firstFree(n)); // earliest free time is pre-selected; the receptionist can change it
    setOpen(false);
    setError('');
  };

  const save = async () => {
  if (!picked) {
    return setError('Select an existing customer from the list.');
  }

  if (!service) return setError('Select a service.');
  if (!staff) return setError('Assign an employee.');
  if (start === null) return setError('Select a free time slot.');

 const selectedService = catalog.services.find(
  (s: AppointmentServiceItem) => s.id === service.id,
);
  const selectedStaff = catalog.employees.find(
  (s) => s.name === staff && s.role === 'STAFF',
);

  if (!selectedService || !selectedStaff) {
    return setError('Selected service or employee is unavailable.');
  }

  if (
    selectedService.assignedStaffIds.length > 0 &&
    !selectedService.assignedStaffIds.includes(selectedStaff.id)
  ) {
    return setError('Employee is not assigned to this service.');
  }

  if (!isFutureSlot(0, start) || !isSlotFree(items, staff, 0, start, duration)) {
    return setError('That slot is no longer available. Choose another time.');
  }

  const appointmentDate = new Date();

  appointmentDate.setHours(
    Math.floor(start / 60),
    start % 60,
    0,
    0
  );

  try {
    await onSave({
      customerId: picked.id,
      serviceId: selectedService.id,
      staffId: selectedStaff.id,
      startTime: appointmentDate.toISOString(),
      source: 'WALK_IN',
      notes: 'Walk-in',
    });
  } catch {
    setError('Unable to save walk-in. Please try again.');
  }
};

  const card = (title: string, children: React.ReactNode) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );

  const input = (props: TextInputProps) => (
    <FieldInput style={styles.input} {...props} />
  );

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <Text style={styles.title}>Add walk-in</Text>
          <Text style={styles.subtitle}>LIVE QUEUE</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
          <Feather name="x" size={22} color={t.text} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => open && scrollRef.current?.scrollToEnd()}
      >
        {card('1. CUSTOMER DETAILS', <>
          {input({
            placeholder: 'Customer name',
            value: name,
            onChangeText: (v) => {
              setName(v);
              if (picked && v !== picked.name) setPicked(null);
            },
          })}

          {suggestions.length > 0 && (
            <View style={styles.suggest}>
              {suggestions.map((c: AppointmentCustomer, i: number) => (
                <Pressable
                  key={c.name}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${c.name}`}
                  onPress={() => pickCustomer(c)}
                  style={[styles.sRow, i > 0 && styles.sDivider]}
                >
                  <View style={styles.sAvatar}><Text style={styles.sAvatarText}>{initials(c.name)}</Text></View>
                  <View style={styles.flex}>
                    <Text style={styles.sName}>{c.name}</Text>
                    <Text style={styles.sPhone}>{c.phone}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          {input({ placeholder: 'Customer phone number', value: phone, onChangeText: setPhone, keyboardType: 'phone-pad' })}
        </>)}

        {card('2. SERVICE SELECTION',
          <ServicePicker
            category={category}
            service={service}
            services={catalog.services}
            onCategory={(c) => { setCategory(c); setService(null); setStaff(null); setStart(null); }}
            onService={(s) => { setService(s); setStaff(null); setStart(null); }}
          />
        )}

        {card('3. ASSIGN EMPLOYEE', <>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} style={styles.select} onPress={() => setOpen(!open)}>
            <Text style={styles.name}>{staff ?? 'Select employee'}</Text>
            <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={t.text} />
          </Pressable>

          {open && (
            <View style={styles.list}>
            {catalog.employees
  .filter((s) => s.role === 'STAFF')
  .map((s) => (
                <Pressable
                  key={s.name}
                  style={[styles.option, staff === s.name && styles.selected]}
                  onPress={() => pickStaff(s.name)}
                >
                  <Text style={styles.name}>{s.name} · {s.role}</Text>
                  <Text style={styles.meta}>{info(s.name)}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </>)}

        {card('4. TODAY’S TIME SLOTS', staff && service ? (
          <View style={styles.slots}>
            {slots.map((m) => {
              const free = isFutureSlot(0, m) && isSlotFree(items, staff, 0, m, duration);
              const on = free && m === start;
              return (
                <PressableScale
                  key={m}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on, disabled: !free }}
                  disabled={!free}
                  onPress={() => { setStart(m); setError(''); }}
                  style={[styles.slot, on && (dark ? styles.slotOnDark : styles.slotOn), !free && styles.slotOff]}
                >
                  {on && !dark && (
                    <LinearGradient colors={t.buttonGradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.slotGradient} />
                  )}
                  <Text style={[styles.slotText, on && (dark ? styles.slotTextOnDark : styles.slotTextOn), !free && styles.slotTextOff]}>
                    {formatClock(m)}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        ) : (
          <Text style={styles.note}>Assign an employee to see the free time slots.</Text>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        {error !== '' && <Text style={styles.error}>{error}</Text>}
        {dark ? (
          <PressableScale accessibilityRole="button" onPress={save} style={styles.whiteBtn}>
            <Text style={styles.whiteBtnText}>Add to queue</Text>
          </PressableScale>
        ) : (
          <GradientButton title="Add to queue" onPress={save} />
        )}
        <PressableScale accessibilityRole="button" onPress={onClose} style={styles.outline}>
          <Text style={styles.outlineText}>Cancel</Text>
        </PressableScale>
      </View>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const rose = color ? brand.rose : t.textMuted;
  const border = color ? brand.purple : t.outline;
  const fieldBg = color ? t.bg : t.accentSoft;
  return StyleSheet.create({
    flex: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 2 },
    title: { fontFamily: fonts.heading, fontSize: 32, color: t.text },
    subtitle: { fontFamily: fonts.sans, fontSize: 12, color: color ? brand.rose : t.text, marginTop: 8 },
    close: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: t.card, boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.18)' },
    scroll: { flexShrink: 1 },
    content: { paddingTop: 18, paddingBottom: 8, gap: 18 },
    card: { backgroundColor: t.card, borderRadius: 24, padding: 16, gap: 10, boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.14)' },
    cardTitle: { fontFamily: fonts.sansBold, fontSize: 10, letterSpacing: 1.5, color: t.text },
    note: { fontFamily: fonts.sans, fontSize: 13, color: rose },
    input: color ? {} : {
      backgroundColor: t.mode === 'dark' ? 'rgba(255,255,255,0.08)' : '#F3F3F4',
      borderWidth: 1,
      borderColor: t.mode === 'dark' ? 'rgba(255,255,255,0.18)' : t.divider,
    },

    // name suggestions
    suggest: { borderRadius: 14, backgroundColor: t.surface, overflow: 'hidden', boxShadow: '0px 4px 10px rgba(107, 74, 58, 0.16)' },
    sRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12 },
    sDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    sAvatar: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: color ? brand.purple : t.text },
    sAvatarText: { fontFamily: fonts.heading, fontSize: 14, color: color ? brand.white : t.bg },
    sName: { fontFamily: fonts.sansBold, fontSize: 13, color: t.text },
    sPhone: { fontFamily: fonts.sans, fontSize: 11, color: rose },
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

    // time slots (same look as the booking form)
    slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    slot: {
  width: '22.5%',
  height: 40,
  borderRadius: 12,
  overflow: 'hidden',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: t.bg,
  borderWidth: 1,
  borderColor: border,
},
    slotOn: { borderColor: 'transparent' },
    slotOnDark: { backgroundColor: '#FFFFFF', borderColor: 'transparent' },
    slotOff: { backgroundColor: t.divider, borderColor: 'transparent', opacity: 0.6 },
    slotGradient: {
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  borderRadius: 11,
},
    slotText: { fontFamily: fonts.sansMedium, fontSize: 11.5, color: rose },
    slotTextOn: { color: t.buttonText },
    slotTextOnDark: { color: '#000000' },
    slotTextOff: { color: rose, textDecorationLine: 'line-through' },

    footer: { paddingTop: 10, gap: 18 },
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
    whiteBtn: { height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
    whiteBtnText: { fontFamily: fonts.sansBold, fontSize: 15, color: '#000000' },
  });
};
