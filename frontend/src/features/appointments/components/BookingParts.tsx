import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  type TextInputProps,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from '@/shared/components/PressableScale';
import { formatLength } from '../format';
import type {
  AppointmentEmployee,
  AppointmentServiceItem,
} from '../appointments.service';

const initials = (name: string) =>
  name.split(' ').map((w) => w[0]).join('').slice(0, 2);

export function useBookingStyles() {
  const t = useTheme();
  return useMemo(() => makeStyles(t), [t]);
}

export function Section({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  const s = useBookingStyles();

  return (
    <View style={s.section}>
      <Text style={s.sectionLabel}>{n} · {title}</Text>
      {children}
    </View>
  );
}

type ChipProps = {
  label: string;
  on: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function Chip({ label, on, disabled, onPress }: ChipProps) {
  const t = useTheme();
  const s = useBookingStyles();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected: on, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.chip, on && s.chipOn, disabled && s.chipOff]}
    >
      {on && (
        <LinearGradient
          colors={(t.mode === 'color'
            ? ['#C27D88', '#6b4a3a', '#B56B78']
            : t.mode === 'dark'
              ? ['#FFFFFF', '#FFFFFF']
              : t.buttonGradient) as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[StyleSheet.absoluteFill, { borderRadius: 19 }]}
        />
      )}
      <Text style={[s.chipText, on && s.chipTextOn, disabled && s.chipTextOff]}>
        {label}
      </Text>
    </PressableScale>
  );
}

export function FieldInput(props: TextInputProps) {
  const t = useTheme();
  const s = useBookingStyles();

  return (
    <TextInput
      placeholderTextColor={t.mode === 'color' ? brand.rose : t.textMuted}
      {...props}
      style={[s.input, props.multiline && s.multi, props.style]}
    />
  );
}

type ServiceProps = {
  category: string | null;
  service: AppointmentServiceItem | null;
  services: AppointmentServiceItem[];
  onCategory: (category: string) => void;
  onService: (service: AppointmentServiceItem) => void;
};

export function ServicePicker({
  category,
  service,
  services,
  onCategory,
  onService,
}: ServiceProps) {
  const s = useBookingStyles();

  const categories = Array.from(
    new Set(services.map((item) => item.category).filter(Boolean)),
  );

  const filteredServices = services.filter(
    (item) => item.category === category,
  );

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.chipRow}
      >
        {categories.map((item) => (
          <Chip
            key={item}
            label={item}
            on={item === category}
            onPress={() => onCategory(item)}
          />
        ))}
      </ScrollView>

      {category ? (
        <View style={s.list}>
          {filteredServices.map((item) => {
            const selected = service?.id === item.id;

            return (
              <PressableScale
                key={item.id}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => onService(item)}
                style={[s.row, selected && s.rowOn]}
              >
                <View style={s.rowText}>
                  <Text style={s.rowTitle}>{item.name}</Text>
                  <Text style={s.rowSub}>
                    {formatLength(item.durationMins)}
                  </Text>
                </View>

                <Text style={s.price}>
                  ₹{item.price.toLocaleString('en-IN')}
                </Text>
              </PressableScale>
            );
          })}

          {filteredServices.length === 0 && (
            <Text style={s.note}>No services in this category.</Text>
          )}
        </View>
      ) : (
        <Text style={s.note}>Choose a category to see services.</Text>
      )}

      {service && (
        <View style={s.summary}>
          <View style={s.summaryBox}>
            <Text style={s.summaryLabel}>DURATION</Text>
            <Text style={s.summaryValue}>
              {formatLength(service.durationMins)}
            </Text>
          </View>

          <View style={s.summaryBox}>
            <Text style={s.summaryLabel}>PRICE</Text>
            <Text style={s.summaryValue}>
              ₹{service.price.toLocaleString('en-IN')}
            </Text>
          </View>
        </View>
      )}
    </>
  );
}

type StaffProps = {
  category: string | null;
  serviceChosen: boolean;
  service: AppointmentServiceItem | null;
  employees: AppointmentEmployee[];
  value: string | null;
  onPick: (name: string) => void;
  info: (name: string) => string;
  blocked: (name: string) => boolean;
};

export function StaffPicker({
  category,
  serviceChosen,
  service,
  employees,
  value,
  onPick,
  info,
  blocked,
}: StaffProps) {
  const s = useBookingStyles();

  if (!serviceChosen) {
    return (
      <Text style={s.note}>
        Select a service first to see available staff.
      </Text>
    );
  }

  const eligibleEmployees = employees.filter((employee) => {
    if (employee.role !== 'STAFF') return false;

    return !service?.assignedStaffIds?.length ||
      service.assignedStaffIds.includes(employee.id);
  });

  return (
    <View style={s.list}>
      {eligibleEmployees.map((employee) => {
        const off = blocked(employee.name);
        const selected = value === employee.name;

        return (
          <PressableScale
            key={employee.id}
            accessibilityRole="radio"
            accessibilityState={{ selected, disabled: off }}
            disabled={off}
            onPress={() => onPick(employee.name)}
            style={[s.row, selected && s.rowOn, off && s.chipOff]}
          >
            <View style={s.avatar}>
              <Text style={s.avatarText}>{initials(employee.name)}</Text>
            </View>

            <View style={s.rowText}>
              <Text style={s.rowTitle}>{employee.name}</Text>
              <Text style={s.rowSub}>{employee.role}</Text>
              <Text style={s.rowSub}>
                {category ? info(employee.name) : 'Available staff'}
              </Text>
            </View>
          </PressableScale>
        );
      })}

      {eligibleEmployees.length === 0 && (
        <Text style={s.note}>No staff assigned to this service.</Text>
      )}
    </View>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const rose = color ? brand.rose : t.textMuted;
  const border = color ? brand.purple : t.outline;

  return StyleSheet.create({
    section: {
      padding: 18,
      gap: 10,
      borderRadius: 20,
      backgroundColor: t.card,
    },
    sectionLabel: {
      fontFamily: fonts.sansBold,
      fontSize: 10,
      letterSpacing: 1.5,
      color: color ? brand.purple : t.text,
    },
    note: {
      fontFamily: fonts.sans,
      fontSize: 13,
      color: rose,
    },
    chipRow: { gap: 8 },
    chip: {
      paddingHorizontal: 14,
      height: 38,
      borderRadius: 19,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: border,
      backgroundColor: 'transparent',
      overflow: 'hidden',
    },
    chipOn: {
      borderWidth: 0,
      paddingHorizontal: 15,
      backgroundColor: 'transparent',
    },
    chipOff: { opacity: 0.4 },
    chipText: {
      fontFamily: fonts.sansMedium,
      fontSize: 13,
      color: rose,
    },
    chipTextOn: { color: color ? brand.white : t.bg },
    chipTextOff: { textDecorationLine: 'line-through' },
    input: {
      minHeight: 44,
      paddingHorizontal: 14,
      borderRadius: 14,
      fontFamily: fonts.sans,
      fontSize: 13,
      color: t.text,
      backgroundColor: t.bg,
    },
    multi: {
      minHeight: 64,
      paddingTop: 12,
      textAlignVertical: 'top',
    },
    list: { gap: 8 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: 'transparent',
      backgroundColor: t.bg,
    },
    rowOn: { borderColor: border },
    rowText: { flex: 1 },
    rowTitle: {
      fontFamily: fonts.sansBold,
      fontSize: 14,
      color: t.text,
    },
    rowSub: {
      fontFamily: fonts.sans,
      fontSize: 12,
      color: rose,
      marginTop: 1,
    },
    price: {
      fontFamily: fonts.sansBold,
      fontSize: 14,
      color: t.text,
    },
    summary: { flexDirection: 'row', gap: 10 },
    summaryBox: {
      flex: 1,
      padding: 12,
      borderRadius: 14,
      backgroundColor: t.bg,
    },
    summaryLabel: {
      fontFamily: fonts.sans,
      fontSize: 10,
      letterSpacing: 1.2,
      color: rose,
    },
    summaryValue: {
      fontFamily: fonts.heading,
      fontSize: 18,
      color: t.text,
      marginTop: 2,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: color ? brand.purple : t.text,
    },
    avatarText: {
      fontFamily: fonts.heading,
      fontSize: 15,
      color: color ? brand.white : t.bg,
    },
  });
};