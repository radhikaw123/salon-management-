import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { SheetHeader, sheetContent } from '@/shared/components/SheetParts';
import { SearchField } from '@/shared/components/SearchField';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import { DateStrip } from './DateStrip';
import { Section, FieldInput, ServicePicker, StaffPicker } from './BookingParts';
import { formatClock } from '../format';
import { isSlotFree } from '../useAppointments';
import { RECENT_CUSTOMERS, OPEN_MIN, CLOSE_MIN, STAFF_CATEGORIES, type ServiceItem } from '../catalog';
import type { Appointment } from '../mock';

type Props = {
  visible: boolean;
  items: Appointment[];
  initialDay: number; // 0 = today
  onClose: () => void;
  onSave: (a: Omit<Appointment, 'id'>) => void;
};

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);
const digits = (s: string) => s.replace(/\D/g, '');

// Booking form: customer, service, employee, date and time, notes.
// Busy employees and overlapping times are disabled, so double booking is not possible.
export function AddAppointmentSheet({ visible, items, initialDay, onClose, onSave }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<{ name: string; phone: string } | null>(null);
  const [newMode, setNewMode] = useState(false);
  const [newName, setNewName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [service, setService] = useState<ServiceItem | null>(null);
  const [staff, setStaff] = useState<string | null>(null);
  const [day, setDay] = useState(0);
  const [start, setStart] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [special, setSpecial] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setQuery(''); setPicked(null); setNewMode(false); setNewName(''); setPhone('');
    setCategory(null); setService(null); setStaff(null); setDay(initialDay); setStart(null);
    setNotes(''); setSpecial(''); setRemarks(''); setError('');
  }, [visible, initialDay]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qd = digits(query);
    return RECENT_CUSTOMERS.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || (qd.length > 0 && digits(c.phone).includes(qd)),
    ).slice(0, 4);
  }, [query]);

  const duration = service?.durationMin ?? 0;
  const slots = useMemo(() => {
    const list: number[] = [];
    for (let m = OPEN_MIN; duration > 0 && m + duration <= CLOSE_MIN; m += 30) list.push(m);
    return list;
  }, [duration]);

  const freeCount = (name: string) => slots.filter((m) => isSlotFree(items, name, day, m, duration)).length;

  const pickCustomer = (c: { name: string; phone: string }) => {
    setPicked(c);
    setPhone(c.phone);
    setNewMode(false);
    setQuery('');
  };

  const save = (status: 'confirmed' | 'pending') => {
    const customer = newMode ? newName.trim() : picked?.name ?? '';
    if (!customer) return setError('Select an existing customer or add a new one.');
    if (!service) return setError('Select a service.');
    if (!staff) return setError('Select an available employee.');
    if (start === null) return setError('Select a free time slot.');
    if (!isSlotFree(items, staff, day, start, service.durationMin)) {
      return setError('That slot was just taken. Choose another time.');
    }
    const extra = [notes, special, remarks].map((x) => x.trim()).filter(Boolean).join(' | ');
    onSave({
      dayOffset: day,
      startMin: start,
      durationMin: service.durationMin,
      customer,
      phone: phone.trim(),
      service: service.name,
      staff,
      price: service.price,
      status,
      notes: extra || undefined,
    });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <SheetHeader title="Add appointment" subtitle="NEW BOOKING" onClose={onClose} />
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
          {newMode && <FieldInput placeholder="New customer full name" value={newName} onChangeText={setNewName} />}
          <FieldInput placeholder="Customer phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        </Section>

        <Section n={2} title="SERVICE SELECTION">
          <ServicePicker
            category={category}
            service={service}
            onCategory={(c) => { setCategory(c); setService(null); setStaff(null); setStart(null); }}
            onService={(s) => { setService(s); setStaff(null); setStart(null); }}
          />
        </Section>

        <Section n={3} title="STAFF SELECTION">
          <StaffPicker
            category={category}
            serviceChosen={!!service}
            value={staff}
            onPick={(n) => { setStaff(n); setStart(null); }}
            blocked={(n) => !STAFF_CATEGORIES[n]?.includes(category ?? '') || freeCount(n) === 0}
            info={(n) => (freeCount(n) === 0 ? 'Fully booked' : `Available · ${freeCount(n)} slots`)}
          />
        </Section>

        <Section n={4} title="APPOINTMENT SCHEDULING">
          <DateStrip hideAll value={String(day)} onChange={(k) => { setDay(Number(k)); setStart(null); }} />
          <View style={styles.legend}>
            <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: t.accentSoft }]} /><Text style={styles.tiny2}>Available</Text></View>
            <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: t.divider }]} /><Text style={styles.tiny2}>Unavailable</Text></View>
            <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: brand.purple }]} /><Text style={styles.tiny2}>Selected</Text></View>
          </View>
          {staff && service ? (
            <View style={styles.slots}>
              {slots.map((m) => {
                const free = isSlotFree(items, staff, day, m, duration);
                const on = m === start;
                return (
                  <PressableScale
                    key={m}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on, disabled: !free }}
                    disabled={!free}
                    onPress={() => setStart(m)}
                    style={[styles.slot, on && styles.slotOn, !free && styles.slotOff]}
                  >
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
          <FieldInput multiline placeholder="Customer notes" value={notes} onChangeText={setNotes} />
          <FieldInput multiline placeholder="Special requirements" value={special} onChangeText={setSpecial} />
          <FieldInput multiline placeholder="Booking remarks" value={remarks} onChangeText={setRemarks} />
        </Section>
      </ScrollView>

      <View style={styles.footer}>
        {error !== '' && <Text style={styles.error}>{error}</Text>}
        <GradientButton title="Confirm Appointment" onPress={() => save('confirmed')} />
        <View style={styles.footRow}>
          <PressableScale accessibilityRole="button" onPress={() => save('pending')} style={[styles.outline, styles.flex]}>
            <Text style={styles.outlineText}>Save as Pending</Text>
          </PressableScale>
          <PressableScale accessibilityRole="button" onPress={onClose} style={[styles.outline, styles.flex]}>
            <Text style={styles.outlineText}>Cancel</Text>
          </PressableScale>
        </View>
      </View>
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    scroll: { flexShrink: 1 },
    note: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted },
    tiny: { fontFamily: fonts.sans, fontSize: 10.5, letterSpacing: 1.5, color: t.textMuted },
    tiny2: { fontFamily: fonts.sans, fontSize: 11, color: t.textMuted },
    link: { fontFamily: fonts.sansBold, fontSize: 13, color: t.accent },
    pickedRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: t.accentSoft },
    cRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
    cAvatar: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: brand.purple },
    cAvatarText: { fontFamily: fonts.heading, fontSize: 15, color: brand.white },
    cName: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    cPhone: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted },
    legend: { flexDirection: 'row', gap: 16 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    dot: { width: 10, height: 10, borderRadius: 3 },
    slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    slot: { width: '22.5%', height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: t.accentSoft },
    slotOn: { backgroundColor: brand.purple },
    slotOff: { backgroundColor: t.divider, opacity: 0.6 },
    slotText: { fontFamily: fonts.sansMedium, fontSize: 11.5, color: t.accent },
    slotTextOn: { color: brand.white },
    slotTextOff: { color: t.textMuted, textDecorationLine: 'line-through' },
    footer: { padding: spacing.md, paddingTop: spacing.sm, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    footRow: { flexDirection: 'row', gap: 10 },
    outline: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1.5, borderColor: t.outline },
    outlineText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    error: { fontFamily: fonts.sansMedium, fontSize: 13, color: brand.danger },
  });
