import React, { useMemo, useRef } from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { brand, fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { sheetContent } from '@/shared/components/SheetParts';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { PressableScale } from '@/shared/components/PressableScale';
import { formatDateTime, formatDuration, formatRupees } from '../format';
import type { HistoryItem, StaffCustomer } from '../mock';

export type ServiceEntry = { item: HistoryItem; customer: StaffCustomer };
type Props = { entry: ServiceEntry | null; onClose: () => void };

// Popup for one completed service (opened from the history list)
export function ServiceDetailSheet({ entry, onClose }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  const brown = t.mode === 'color' ? brand.purple : t.text;

  // keep the last entry so the content stays visible while the sheet slides down
  const last = useRef<ServiceEntry | null>(null);
  if (entry) last.current = entry;
  const shown = entry ?? last.current;

  const Section = ({ title, tinted, children }: { title: string; tinted?: boolean; children: React.ReactNode }) => (
    <View style={[styles.section, tinted && styles.sectionTinted]}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  const Row = ({ label, value, divider }: { label: string; value: string; divider?: boolean }) => (
    <View style={[styles.row, divider && styles.rowDivider]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );

  return (
    <BottomSheet visible={!!entry} onClose={onClose}>
      {shown && (
        <>
          <View style={styles.header}>
            <LinearGradient
              colors={t.avatarGradient}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.avatar}
            >
              <Text style={styles.initials}>{shown.customer.initials}</Text>
            </LinearGradient>
            <View style={styles.headerText}>
              <StatusBadge label="COMPLETED" />
              <Text style={styles.name} numberOfLines={1}>{shown.customer.name}</Text>
              <Text style={[styles.sub, { color: rose }]}>{shown.item.service}</Text>
            </View>
            <PressableScale accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
              <Feather name="x" size={20} color={brown} />
            </PressableScale>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={sheetContent}>
            <Section title="SERVICE INFORMATION">
              <Row label="Category" value={shown.item.category} />
              <Row divider label="Completed" value={formatDateTime(shown.item.completedAt)} />
              <Row divider label="Actual duration" value={formatDuration(shown.item.durationMin)} />
            </Section>

            <Section title="FINANCIAL SNAPSHOT" tinted>
              <Row label="Service price" value={formatRupees(shown.item.price)} />
              <Row label="Commission at completion" value={`${shown.item.commissionPct}%`} />
              <Row
                label="Commission earned"
                value={formatRupees((shown.item.price * shown.item.commissionPct) / 100)}
              />
              <Text style={styles.note}>These values are locked to the completed service record.</Text>
            </Section>

            <Section title="SERVICE NOTES">
              <Text style={styles.notes}>{shown.item.notes}</Text>
            </Section>
          </ScrollView>
        </>
      )}
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  return StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
    avatar: { width: 70, height: 72, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    initials: { fontFamily: fonts.heading, fontSize: 22, color: brand.white },
    headerText: { flex: 1, gap: 2 },
    name: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 34, color: color ? brand.rose : t.text },
    sub: { fontFamily: fonts.sans, fontSize: 12 },
    close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: t.card },

    section: {
      marginTop: 14,
      padding: 16,
      borderRadius: 24,
      backgroundColor: t.surface,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.22)',
    },
    sectionTinted: {
      backgroundColor: t.card,
      borderWidth: 1,
      borderColor: color ? brand.purple : t.divider,
      boxShadow: 'none',
    },
    sectionTitle: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.8, color: t.text, marginBottom: 6 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
    rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color ? brand.cream : t.divider },
    rowLabel: { fontFamily: fonts.sans, fontSize: 15, color: t.text },
    rowValue: { fontFamily: fonts.sansBold, fontSize: 15, color: t.text },
    note: { fontFamily: fonts.sans, fontSize: 12, color: t.text, marginTop: 4 },
    notes: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: t.text },
  });
};