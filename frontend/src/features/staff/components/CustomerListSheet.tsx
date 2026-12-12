import React, { useMemo, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { SheetHeader, sheetContent } from '@/shared/components/SheetParts';
import { mockAppointments, mockStaffCustomers } from '../mock';

export type ListKind = 'upcoming' | 'total';
type Props = { kind: ListKind | null; onClose: () => void };

type RowProps = { initials: string; name: string; subtitle: string; trailing: string };

// Same card style as the rows in Customer history: accent bar, pill avatar, name, rose subtitle
function PersonCard({ initials, name, subtitle, trailing }: RowProps) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  return (
    <View style={styles.card}>
      <LinearGradient
        colors={t.buttonGradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.accent}
      />
      <View style={styles.body}>
        <LinearGradient
          colors={t.avatarGradient}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.avatar}
        >
          <Text style={styles.initials}>{initials}</Text>
        </LinearGradient>
        <View style={styles.text}>
          <Text style={styles.name} numberOfLines={1}>{name}</Text>
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        </View>
        <Text style={styles.trailing}>{trailing}</Text>
      </View>
    </View>
  );
}

// Popup list opened from the Upcoming and Total customers cards
export function CustomerListSheet({ kind, onClose }: Props) {
  const last = useRef<ListKind | null>(null);
  if (kind) last.current = kind;
  const shown = kind ?? last.current;

  // one list, nearest first: today's appointments, then tomorrow's
  const upcoming = useMemo(
    () => [
      ...mockAppointments.filter((a) => a.day === 'today'),
      ...mockAppointments.filter((a) => a.day === 'tomorrow'),
    ],
    [],
  );
  const completed = useMemo(() => mockStaffCustomers.filter((c) => c.totalVisits >= 5), []);

  return (
    <BottomSheet visible={!!kind} onClose={onClose}>
      {shown && (
        <>
          <SheetHeader
            title={shown === 'upcoming' ? 'Upcoming customers' : 'Total customers'}
            subtitle={
              shown === 'upcoming'
                ? 'Today’s appointments first, then tomorrow'
                : 'Customers with 5+ completed visits'
            }
            onClose={onClose}
          />
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={sheetContent}>
            <View style={listStyles.list}>
              {shown === 'upcoming'
                ? upcoming.map((a) => (
                    <PersonCard key={a.id} initials={a.initials} name={a.name} subtitle={a.service} trailing={a.time} />
                  ))
                : completed.map((c) => (
                    <PersonCard
                      key={c.id}
                      initials={c.initials}
                      name={c.name}
                      subtitle={`${c.totalVisits} completed visits`}
                      trailing={c.lastVisit}
                    />
                  ))}
            </View>
          </ScrollView>
        </>
      )}
    </BottomSheet>
  );
}

const listStyles = StyleSheet.create({
  list: { gap: 10 },
});

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: t.surface,
      borderRadius: 22,
      overflow: 'hidden',
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)',
    },
    accent: { width: 5 },
    body: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 10 },
    avatar: { width: 96, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    initials: { fontFamily: fonts.heading, fontSize: 18, color: brand.white },
    text: { flex: 1, gap: 2 },
    name: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 22, color: t.text },
    subtitle: { fontFamily: fonts.sans, fontSize: 12, color: t.mode === 'color' ? brand.rose : t.textMuted },
    trailing: { fontFamily: fonts.sansBold, fontSize: 13, color: t.accent },
  });