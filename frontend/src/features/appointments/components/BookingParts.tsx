import React, { useMemo } from 'react';
import { View, Text, ScrollView, TextInput, StyleSheet, type TextInputProps } from 'react-native';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from '@/shared/components/PressableScale';
import { formatLength } from '../format';
import { STAFF } from '../mock';
import { CATEGORIES, SERVICES_BY_CATEGORY, STAFF_CATEGORIES, type ServiceItem } from '../catalog';

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

export function useBookingStyles() {
  const t = useTheme();
  return useMemo(() => makeStyles(t), [t]);
}

// White card with a numbered heading, like "1 · CUSTOMER DETAILS"
export function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  const s = useBookingStyles();
  return (
    <View style={s.section}>
      <Text style={s.sectionLabel}>{n} · {title}</Text>
      {children}
    </View>
  );
}

type ChipProps = { label: string; on: boolean; disabled?: boolean; onPress: () => void };

export function Chip({ label, on, disabled, onPress }: ChipProps) {
  const s = useBookingStyles();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected: on, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.chip, on && s.chipOn, disabled && s.chipOff]}
    >
      <Text style={[s.chipText, on && s.chipTextOn, disabled && s.chipTextOff]}>{label}</Text>
    </PressableScale>
  );
}

export function FieldInput(props: TextInputProps) {
  const t = useTheme();
  const s = useBookingStyles();
  return (
    <TextInput
      placeholderTextColor={t.placeholder}
      {...props}
      style={[s.input, props.multiline && s.multi, props.style]}
    />
  );
}

type ServiceProps = {
  category: string | null;
  service: ServiceItem | null;
  onCategory: (c: string) => void;
  onService: (s: ServiceItem) => void;
};

// category chips, then the services of that category with duration and price
export function ServicePicker({ category, service, onCategory, onService }: ServiceProps) {
  const s = useBookingStyles();
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chipRow}>
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c} on={c === category} onPress={() => onCategory(c)} />
        ))}
      </ScrollView>

      {category ? (
        <View style={s.list}>
          {SERVICES_BY_CATEGORY[category].map((sv) => {
            const on = service?.name === sv.name;
            return (
              <PressableScale
                key={sv.name}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => onService(sv)}
                style={[s.row, on && s.rowOn]}
              >
                <View style={s.rowText}>
                  <Text style={s.rowTitle}>{sv.name}</Text>
                  <Text style={s.rowSub}>{formatLength(sv.durationMin)}</Text>
                </View>
                <Text style={s.price}>₹{sv.price.toLocaleString('en-IN')}</Text>
              </PressableScale>
            );
          })}
        </View>
      ) : (
        <Text style={s.note}>Choose a category to see services.</Text>
      )}

      {service && (
        <View style={s.summary}>
          <View style={s.summaryBox}>
            <Text style={s.summaryLabel}>DURATION</Text>
            <Text style={s.summaryValue}>{formatLength(service.durationMin)}</Text>
          </View>
          <View style={s.summaryBox}>
            <Text style={s.summaryLabel}>PRICE</Text>
            <Text style={s.summaryValue}>₹{service.price.toLocaleString('en-IN')}</Text>
          </View>
        </View>
      )}
    </>
  );
}

type StaffProps = {
  category: string | null;
  serviceChosen: boolean;
  value: string | null;
  onPick: (name: string) => void;
  info: (name: string) => string;
  blocked: (name: string) => boolean;
};

// employees with photo initials, designation and availability. Unavailable ones are disabled.
export function StaffPicker({ category, serviceChosen, value, onPick, info, blocked }: StaffProps) {
  const s = useBookingStyles();
  if (!serviceChosen) return <Text style={s.note}>Select a service first to see which staff are available.</Text>;

  return (
    <View style={s.list}>
      {STAFF.map((p) => {
        const offers = !!category && STAFF_CATEGORIES[p.name]?.includes(category);
        const off = !offers || blocked(p.name);
        const on = value === p.name;
        return (
          <PressableScale
            key={p.name}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, disabled: off }}
            disabled={off}
            onPress={() => onPick(p.name)}
            style={[s.row, on && s.rowOn, off && s.chipOff]}
          >
            <View style={s.avatar}><Text style={s.avatarText}>{initials(p.name)}</Text></View>
            <View style={s.rowText}>
              <Text style={s.rowTitle}>{p.name}</Text>
              <Text style={s.rowSub}>{p.role}</Text>
              <Text style={s.rowSub}>{offers ? info(p.name) : `Does not offer ${category}`}</Text>
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    section: {
      padding: 16,
      gap: 12,
      borderRadius: 20,
      backgroundColor: t.surface,
      boxShadow: '0px 6px 16px rgba(104, 51, 124, 0.10)',
    },
    sectionLabel: { fontFamily: fonts.sansBold, fontSize: 10.5, letterSpacing: 1.8, color: t.accent },
    note: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted },
    chipRow: { gap: 8 },
    chip: {
      paddingHorizontal: 14,
      height: 38,
      borderRadius: 19,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: t.outline,
      backgroundColor: t.surface,
    },
    chipOn: { backgroundColor: brand.purple, borderColor: brand.purple },
    chipOff: { opacity: 0.4 },
    chipText: { fontFamily: fonts.sansMedium, fontSize: 13, color: t.text },
    chipTextOn: { color: brand.white },
    chipTextOff: { textDecorationLine: 'line-through' },
    input: {
      minHeight: 48,
      paddingHorizontal: 14,
      borderRadius: 14,
      fontFamily: fonts.sans,
      fontSize: 14,
      color: t.text,
      backgroundColor: t.accentSoft,
    },
    multi: { minHeight: 64, paddingTop: 12, textAlignVertical: 'top' },
    list: { gap: 8 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: 'transparent',
      backgroundColor: t.accentSoft,
    },
    rowOn: { borderColor: brand.purple },
    rowText: { flex: 1 },
    rowTitle: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    rowSub: { fontFamily: fonts.sans, fontSize: 12, color: t.textMuted, marginTop: 1 },
    price: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    summary: { flexDirection: 'row', gap: 10 },
    summaryBox: { flex: 1, padding: 12, borderRadius: 14, backgroundColor: t.accentSoft },
    summaryLabel: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.2, color: t.textMuted },
    summaryValue: { fontFamily: fonts.heading, fontSize: 18, color: t.text, marginTop: 2 },
    avatar: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: brand.purple },
    avatarText: { fontFamily: fonts.heading, fontSize: 15, color: brand.white },
  });
