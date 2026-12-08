import React, { useEffect, useMemo, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Modal, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { staffSummary, type StaffCustomer } from '../mock';

type Props = { customer: StaffCustomer | null; onClose: () => void; depthProgress?: Animated.Value };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function IconRow({ icon, value }: { icon: 'mail' | 'phone'; value: string }) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  return (
    <View style={styles.row}>
            <Feather name={icon} size={16} color={t.mode === 'color' ? brand.purple : t.textMuted} />
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function CustomerDetailSheet({ customer, onClose, depthProgress }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const insets = useSafeAreaInsets();
  const localProgress = useRef(new Animated.Value(0)).current;
  const progress = depthProgress ?? localProgress;
  const running = useRef<Animated.CompositeAnimation | null>(null);
  const closing = useRef(false);
  const cycle = useRef(0);
  const reduce = useRef(true);
  const visible = !!customer;
  useEffect(() => {
    if (!visible) return;
    return () => { cycle.current++; running.current?.stop(); progress.setValue(0); };
  }, [visible, progress]);

  async function enter() {
    closing.current = false;
    const token = ++cycle.current;
    reduce.current = await AccessibilityInfo.isReduceMotionEnabled().catch(() => true);
    if (token !== cycle.current) return;
    if (reduce.current) { progress.setValue(1); return; }
    running.current = Animated.timing(progress, {
      toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true,
    });
    running.current.start();
  }

  function close() {
    if (closing.current) return;
    closing.current = true;
    cycle.current++;
    running.current?.stop();
    if (reduce.current) { progress.setValue(0); onClose(); return; }
    running.current = Animated.timing(progress, {
      toValue: 0, duration: 260, easing: Easing.inOut(Easing.cubic), useNativeDriver: true,
    });
    running.current.start(({ finished }) => { if (finished) onClose(); });
  }


  return (
    <Modal
      visible={!!customer}
      transparent
      animationType="none"
      onShow={enter}
      statusBarTranslucent
      onRequestClose={close}
    >
      <View style={styles.overlay} accessibilityViewIsModal>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: t.mode === 'dark' ? '#000' : '#442737', opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0, 0.38] }) }]} />
        <Pressable
          accessibilityLabel="Close details"
          style={StyleSheet.absoluteFill}
          onPress={close}
        />

        {customer && (
          <Animated.View style={[styles.sheet, {
            paddingBottom: insets.bottom + 16,
            opacity: progress.interpolate({ inputRange: [0, 0.22, 1], outputRange: [0, 0.85, 1] }),
            transform: [
              { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [92, 0] }) },
              { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
            ],
          }]}>
            <View style={styles.handle} />

            <View style={styles.header}>
                            <LinearGradient
                colors={t.avatarGradient}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>{customer.initials}</Text>
              </LinearGradient>

              <View style={styles.headerText}>
                <StatusBadge label="ALLOCATED TO YOU" />
                <Text style={styles.name}>{customer.name}</Text>
                <Text style={styles.phone}>{customer.phone}</Text>
              </View>
                             <Pressable
  accessibilityRole="button"
  accessibilityLabel="Close"
  hitSlop={8}
  onPress={close}
  style={styles.close}
>
  <Feather name="x" size={18} color={t.mode === 'color' ? brand.purple : t.text} />
</Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
              <Section title="PERSONAL INFORMATION">
                <IconRow icon="mail" value={customer.email} />
                <IconRow icon="phone" value={customer.phone} />
              </Section>

              <Section title="CUSTOMER ALLOCATION">
                <Row label="Assigned employee" value={staffSummary.staffName} />
                <Row label="Employee ID" value={staffSummary.employeeId} />
              </Section>

              <Section title="SERVICE PREFERENCES">
                <Row label="Frequently booked" value={customer.favoriteService} />
                <Text style={styles.preference}>Preference: {customer.preference}</Text>
              </Section>

              <Section title="VISIT HISTORY">
                <Row label="Total visits" value={String(customer.totalVisits)} />
                <Row label="Last visit" value={customer.lastVisit} />
                <Row label="Next appointment" value={customer.nextAppointment} />
              </Section>

              <Section title="PREVIOUS SERVICES">
                {customer.previousServices.map((s, i) => (
                  <View key={`${s.name}-${s.date}`}>
                    {i > 0 && <View style={styles.divider} />}
                    <View style={styles.row}>
                      <Text style={styles.prevName}>{s.name}</Text>
                      <Text style={styles.prevDate}>{s.date}</Text>
                                            <StatusBadge label="COMPLETED" />
                    </View>
                  </View>
                ))}
              </Section>
            </ScrollView>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}

const makeStyles = (t: AppTheme) => StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '90%',
    backgroundColor: t.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: t.divider,
    marginBottom: 14,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 62, height: 66, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.heading, fontSize: 22, color: brand.white },
  headerText: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.heading, fontSize: 28, color: t.mode === 'color' ? brand.rose : t.text },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
   phone: { fontFamily: fonts.sans, fontSize: 12, color: t.mode === 'color' ? brand.rose : t.textMuted },
  close: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.card,
  },
  content: { paddingTop: 16, paddingBottom: 8, gap: 12 },
  section: {
    backgroundColor: t.surface,
    borderRadius: 24,
    padding: 16,
    gap: 10,
    boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.22)',
  },
   sectionTitle: { fontFamily: fonts.sansMedium, fontSize: 10, letterSpacing: 1.5, color: t.text },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
   rowLabel: { fontFamily: fonts.sans, fontSize: 14, color: t.text },
  rowValue: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
  preference: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted },
   divider: { height: StyleSheet.hairlineWidth, backgroundColor: t.mode === 'color' ? brand.cream : t.divider, marginVertical: 10 },
  prevName: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 14, color: t.text },
  prevDate: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted },
  prevStatus: { fontFamily: fonts.sansBold, fontSize: 9, letterSpacing: 1, color: t.accent },
});
