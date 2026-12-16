import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  Alert,
  Linking,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, colors, fonts, spacing, radius, typography, useTheme, type AppTheme } from '../../../shared/theme';
import { OwnerWorkspaceHeader } from '../../../shared/components/OwnerWorkspaceHeader';
import { DashboardSkeleton } from '../../../shared/components/Skeleton';
import { GradientText } from '../../../shared/components/GradientText';
import { LoadMoreButton } from '../../../shared/components/LoadMoreButton';

import {
  mockBusinessPulse,
  mockLiveSchedule,
  mockActiveCustomers,
  ActiveCustomer,
  formatRupee,
} from '../../../shared/api/mockData';

type TileProps = {
  label: string;
  value: string;
  caption: string;
  icon: keyof typeof Ionicons.glyphMap;
  filled?: boolean;
  green?: boolean;
  onPress?: () => void;
};

function Tile({ label, value, caption, icon, filled, green, onPress }: TileProps) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const grad = !!filled && t.mode !== 'light'; // in the light theme filled tiles become white
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  const brown = t.mode === 'color' ? brand.purple : t.text;
  const inner = (
    <>
      <View style={styles.tileTop}>
        <Text style={[styles.tileLabel, { color: grad ? 'rgba(255,255,255,0.85)' : rose }]}>{label}</Text>
        <View style={[styles.tileBadge, { backgroundColor: grad ? 'rgba(255,255,255,0.25)' : t.surface }]}>
          <Ionicons name={icon} size={15} color={grad ? brand.white : rose} />
        </View>
      </View>
      <View>
        <Text style={[styles.tileValue, { color: grad ? brand.white : brown }]}>{value}</Text>
        <Text style={[styles.tileCaption, { color: grad ? 'rgba(255,255,255,0.85)' : green ? colors.success : rose }]}>
          {caption}
        </Text>
      </View>
    </>
  );
  const Wrap: any = onPress ? TouchableOpacity : View;
  return (
    <Wrap style={styles.tileWrap} {...(onPress ? { activeOpacity: 0.8, onPress } : {})}>
      {grad ? (
        <LinearGradient colors={t.buttonGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
          {inner}
        </LinearGradient>
      ) : (
        <View style={[styles.tile, { backgroundColor: t.card }]}>{inner}</View>
      )}
    </Wrap>
  );
}

export const DashboardScreen = ({ navigation }: any) => {
  const currentTheme = useTheme();
  const styles = useMemo(() => makeStyles(currentTheme), [currentTheme]);
  const insets = useSafeAreaInsets();
  const rose = roseOf(currentTheme);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isClientsModalOpen, setIsClientsModalOpen] = useState(false);
  const [visibleClientsCount, setVisibleClientsCount] = useState(3);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2200); // 2.2 seconds so skeleton is clearly visible on web & mobile
    return () => clearTimeout(timer);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setRefreshing(false);
    }, 1800);
  };

  const handleBulkWhatsAppReminder = () => {
    Alert.alert(
      'WhatsApp Reminders',
      `Send automated WhatsApp booking reminders and loyalty updates to ${mockActiveCustomers.length} active clients?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Reminders',
          onPress: () => {
            Alert.alert(
              'Reminders Sent! 🎉',
              `WhatsApp reminders scheduled successfully for ${mockActiveCustomers.length} active salon clients.`
            );
          },
        },
      ]
    );
  };

  const handleSingleWhatsAppReminder = (client: ActiveCustomer) => {
    const defaultMsg = encodeURIComponent(
      `Hi ${client.name}! Greetings from Isabella Salon. We hope you loved your ${client.lastService}! Would you like to schedule your next appointment?`
    );
    const cleanPhone = client.phone.replace(/[^0-9]/g, '');
    const url = `whatsapp://send?phone=${cleanPhone}&text=${defaultMsg}`;

    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(url);
        } else {
          Alert.alert(
            `WhatsApp Reminder - ${client.name}`,
            `Reminder message:\n\n"Hi ${client.name}! Greetings from Isabella Salon. We hope you loved your ${client.lastService}! Would you like to schedule your next appointment?"\n\nSent to ${client.phone}`
          );
        }
      })
      .catch(() => {
        Alert.alert(
          `WhatsApp Reminder - ${client.name}`,
          `Reminder queued for ${client.phone} (${client.name}).`
        );
      });
  };

  return (
    <View style={[styles.screen, { backgroundColor: currentTheme.bg }]}>
      <StatusBar barStyle={currentTheme.statusBar} />

      <OwnerWorkspaceHeader
        topInset={insets.top}
        eyebrow="THURSDAY, 14 NOVEMBER"
        title="Good morning"
        subtitle="Salon overview"
        onProfilePress={() => navigation?.navigate('Profile', {
          name: 'Isabella Rossi',
          subtitle: 'Salon Owner & Director · ID OWN-0001',
          caption: 'OWNER WORKSPACE',
          initials: 'IR',
        })}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.purple}
            colors={[colors.purple]}
          />
        }
      >

        

           

            <View style={styles.statsGrid}>
              <Tile
                filled
                icon="trending-up-outline"
                label="REVENUE THIS MONTH"
                value={formatRupee(mockBusinessPulse.revenueThisMonth)}
                caption={`+${mockBusinessPulse.revenueChangePct}% from last month`}
              />
              <Tile
                icon="card-outline"
                label="OWNER INCOME"
                value={formatRupee(mockBusinessPulse.ownerIncome)}
                caption="After payroll & expenses"
              />
              <Tile
                green
                icon="checkmark-circle-outline"
                label="PAID TICKETS"
                value={String(mockBusinessPulse.paidTickets)}
                caption={`${formatRupee(mockBusinessPulse.paidCollected)} collected`}
              />
              <Tile
                filled
                icon="time-outline"
                label="UNPAID TICKETS"
                value={String(mockBusinessPulse.unpaidTickets)}
                caption={`${formatRupee(mockBusinessPulse.unpaidOutstanding)} outstanding`}
              />
              <Tile
                icon="people-outline"
                label="ACTIVE CLIENTS"
                value={mockBusinessPulse.activeClients.toLocaleString('en-IN')}
                caption="+2.3% this month"
                onPress={() => {
                  setVisibleClientsCount(3);
                  setIsClientsModalOpen(true);
                }}
              />
              <Tile
                icon="person-outline"
                label="TOTAL STAFF"
                value={String(mockBusinessPulse.totalStaff)}
                caption={`${mockBusinessPulse.staffActiveToday} active today`}
              />
            </View>

            <View style={[styles.sectionHeader, { marginTop: spacing.md }]}>
              <View>
                <Text style={styles.sectionCaption}>LIVE SCHEDULE</Text>
                <GradientText colors={currentTheme.headingGradient} style={styles.sectionTitle}>
                  Coming up
                </GradientText>
              </View>
              <View style={styles.pillBadge}>
                <Text style={styles.pillBadgeText}>3 of 18</Text>
              </View>
            </View>

            {mockLiveSchedule.map((item) => (
              <View key={item.id} style={styles.appointmentRow}>
                <Text style={styles.timeText}>{item.time}</Text>
                <View style={styles.timeDivider} />
                <View style={styles.appointmentInfo}>
                  <Text style={styles.clientName}>{item.clientName}</Text>
                  <Text style={styles.serviceText}>
                    {item.serviceName} · {item.staffName}
                  </Text>
                </View>
                <TouchableOpacity style={styles.moreButton}>
                  <Ionicons
                    name="ellipsis-horizontal"
                    size={16}
                    color={currentTheme.mode === 'color' ? brand.rose : currentTheme.textMuted}
                  />
                </TouchableOpacity>
              </View>
            ))}
         

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Active Clients Popup Modal */}
      <Modal
        visible={isClientsModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsClientsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setIsClientsModalOpen(false)}
          />
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
            {/* Sheet Handle */}
            <View style={styles.sheetHandle} />

            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <Text style={styles.modalEyebrow}>CLIENT DIRECTORY</Text>
                <View style={styles.modalTitleRow}>
                  <Text style={styles.modalTitle}>Active Clients</Text>
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>
                      {mockBusinessPulse.activeClients.toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.modalHeaderRight}>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Close active clients"
                  onPress={() => setIsClientsModalOpen(false)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                 <Ionicons name="close" size={22} color={currentTheme.mode === 'color' ? brand.purple : currentTheme.text} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Sub-header info */}
            <View style={styles.modalSubHeader}>
              <Text style={styles.modalSubHeaderText}>
                Showing {Math.min(visibleClientsCount, mockActiveCustomers.length)} of {mockActiveCustomers.length} active clients
              </Text>
            </View>

            {/* Customer List */}
            <ScrollView
              style={styles.customerList}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.customerListContent}
            >
              {mockActiveCustomers.slice(0, visibleClientsCount).map((client) => (
                <View key={client.id} style={styles.customerCard}>
                  {/* Avatar Initials */}
                  <LinearGradient colors={currentTheme.mode === 'dark' ? ['#FFFFFF', '#FFFFFF'] : currentTheme.buttonGradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.customerAvatar}>
  <Text style={styles.customerAvatarText}>{client.initials}</Text>
</LinearGradient>

                  {/* Customer Info */}
                  <View style={styles.customerInfo}>
                    <View style={styles.customerNameRow}>
                      <Text style={styles.customerName}>{client.name}</Text>
                      <View
                        style={[
                          styles.clientTag,
                          client.status === 'VIP'
                            ? styles.clientTagVip
                            : client.status === 'New'
                            ? styles.clientTagNew
                            : styles.clientTagRegular,
                        ]}
                      >
                        <Text
                          style={[
                            styles.clientTagText,
                            client.status === 'VIP'
                              ? styles.clientTagVipText
                              : client.status === 'New'
                              ? styles.clientTagNewText
                              : styles.clientTagRegularText,
                          ]}
                        >
                          {client.status}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.customerServiceText}>{client.lastService}</Text>

                    <View style={styles.customerMetaRow}>
                      <Ionicons name="time-outline" size={12} color={rose} />
                      <Text style={styles.customerMetaText}>
                        {client.lastVisit} · {client.totalVisits} visits
                      </Text>
                    </View>

                    {client.pendingReminder && (
                      <View style={styles.reminderHintRow}>
                        <Ionicons name="notifications-outline" size={11} color={currentTheme.textMuted} />
                        <Text style={styles.reminderHintText} numberOfLines={1}>
                          {client.pendingReminder}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* WhatsApp Reminder Button */}
                  <TouchableOpacity
                    style={styles.clientWhatsappBtn}
                    activeOpacity={0.7}
                    onPress={() => handleSingleWhatsAppReminder(client)}
                  >
                    <Ionicons name="logo-whatsapp" size={18} color="#25D366" />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Load More Button */}
              {mockActiveCustomers.length > 3 && (
                <LoadMoreButton
                  remaining={Math.max(0, mockActiveCustomers.length - visibleClientsCount)}
                  expanded={visibleClientsCount >= mockActiveCustomers.length}
                  onPress={() => setVisibleClientsCount((count) =>
                    count >= mockActiveCustomers.length
                      ? 3
                      : Math.min(count + 3, mockActiveCustomers.length)
                  )}
                />
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};
const roseOf = (t: AppTheme) => (t.mode === 'color' ? brand.rose : t.textMuted);
const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xxl,
    },

    /* Header */


    /* Greeting and section titles */
    greetingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    greetingTextBox: { flex: 1, paddingRight: 8 },
    dateCaption: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 2, color: theme.text, marginBottom: 6 },
    greetingTitle: { fontFamily: fonts.heading, fontSize: 40, lineHeight: 46, color: theme.mode === 'color' ? brand.rose : theme.text },
    greetingName: { fontStyle: 'italic' },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: spacing.sm },
    sectionCaption: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2, color: theme.text },
    sectionTitle: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 34, color: theme.mode === 'color' ? brand.rose : theme.text },
    sectionLink: { fontFamily: fonts.sansMedium, fontSize: 12, color: theme.mode === 'color' ? brand.rose : theme.textMuted },

    /* Tiles */
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    tileWrap: { width: '48%', marginBottom: 12, borderRadius: 24, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.2)' },
    tile: { height: 150, borderRadius: 24, padding: 14, justifyContent: 'space-between' },
    tileTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
    tileLabel: { flex: 1, fontFamily: fonts.sans, fontSize: 9.5, letterSpacing: 1.5 },
    tileBadge: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
    tileValue: { fontFamily: fonts.headingBold, fontSize: 28 },
    tileCaption: { fontFamily: fonts.sans, fontSize: 11, marginTop: 2 },

    /* Live schedule */
    pillBadge: { backgroundColor: theme.mode === 'color' ? brand.purple : theme.accent, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
    pillBadgeText: { fontFamily: fonts.sansBold, fontSize: 10, color: theme.mode === 'dark' ? '#000000' : '#FFFFFF' },
    appointmentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.card,
      padding: 16,
      borderRadius: 22,
      marginBottom: 12,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.18)',
    },
    timeText: { fontFamily: fonts.headingBold, fontSize: 15, color: theme.mode === 'color' ? brand.purple : theme.text },
    timeDivider: { width: 2, height: 34, borderRadius: 1, marginHorizontal: 12, backgroundColor: theme.mode === 'color' ? brand.rose : theme.divider },
    appointmentInfo: { flex: 1 },
    clientName: { fontFamily: fonts.sansMedium, fontSize: 15, color: theme.text, marginBottom: 2 },
    serviceText: { fontFamily: fonts.sans, fontSize: 12, color: theme.mode === 'color' ? brand.rose : theme.textMuted },
    moreButton: { padding: spacing.xs },

    /* Active Clients Modal Styles */
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.45)',
      justifyContent: 'flex-end',
    },
    modalBackdrop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    modalSheet: { backgroundColor: theme.bg, borderTopLeftRadius: 40, borderTopRightRadius: 40, maxHeight: '86%', paddingHorizontal: 24, paddingTop: 14, paddingBottom: spacing.lg },
sheetHandle: { display: 'none' },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.xs,
    },
    modalHeaderLeft: {
      flex: 1,
      marginRight: spacing.sm,
    },
    modalEyebrow: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 3, color: theme.text },
    modalTitleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, marginTop: 2 },
modalTitle: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 38, color: theme.text, flexShrink: 1 },
countBadge: { backgroundColor: 'rgba(62,142,107,0.16)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
countBadgeText: { fontFamily: fonts.sansBold, fontSize: 10, letterSpacing: 2, color: '#2F7A58' },
    modalHeaderRight: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    modalCloseBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.card, alignItems: 'center', justifyContent: 'center' },
modalSubHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, marginTop: 14, marginBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: theme.mode === 'color' ? 'rgba(183,110,121,0.45)' : theme.divider },
modalSubHeaderText: { fontFamily: fonts.sans, fontSize: 13, color: roseOf(theme) },
    customerList: { flexGrow: 0, flexShrink: 1 },
    customerListContent: {
      paddingBottom: spacing.md,
    },
    customerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 18, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: theme.mode === 'color' ? 'rgba(107,74,58,0.18)' : theme.divider },
customerAvatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
customerAvatarText: { fontFamily: fonts.sans, fontSize: 14, color: theme.mode === 'dark' ? '#000000' : '#FFFFFF' },
    customerInfo: {
      flex: 1,
      marginRight: spacing.sm,
    },
    customerNameRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      marginBottom: 2,
    },
    customerName: { fontFamily: fonts.heading, fontSize: 18, color: theme.text, marginRight: 6, flexShrink: 1 },
clientTag: { paddingHorizontal: 5, paddingVertical: 0, borderRadius: radius.pill },
clientTagText: { fontSize: 8, fontWeight: '700' },
    clientTagVip: { backgroundColor: 'rgba(217,119,6,0.12)' },
    clientTagVipText: {
      color: '#D97706',
    },
    clientTagRegular: {
      backgroundColor: theme.accentSoft,
    },
    clientTagRegularText: {
      color: theme.accent,
    },
    clientTagNew: {
      backgroundColor: '#ECFDF5',
    },
    clientTagNewText: {
      color: '#059669',
    },
    customerServiceText: { fontFamily: fonts.sansBold, fontSize: 13, color: theme.mode === 'color' ? brand.purple : theme.text, marginBottom: 4 },
customerMetaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
customerMetaText: { fontFamily: fonts.sans, fontSize: 12, color: roseOf(theme), marginLeft: 4 },
reminderHintRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.08)' : '#ECE7E3', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginTop: 2, alignSelf: 'flex-start' },
reminderHintText: { fontSize: 10, color: theme.text, fontWeight: '500', marginLeft: 4 },
clientWhatsappBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#E7FCE9', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#C2F3C8' },


  });
