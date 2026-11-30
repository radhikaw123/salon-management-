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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, gradients, fonts, spacing, radius, typography, useTheme, type AppTheme } from '../../../shared/theme';
import { SalonHeader } from '../../../shared/components/SalonHeader';
import { DashboardSkeleton } from '../../../shared/components/Skeleton';
import {
  mockBusinessPulse,
  mockLiveSchedule,
  mockActiveCustomers,
  ActiveCustomer,
  formatRupee,
} from '../../../shared/api/mockData';

export const DashboardScreen = ({ navigation }: any) => {
  const currentTheme = useTheme();
  const styles = useMemo(() => makeStyles(currentTheme), [currentTheme]);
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
      <SalonHeader
        rightActionIcon="refresh-outline"
        onRightActionPress={onRefresh}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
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
        {isLoading ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* Date & Greeting with Profile Avatar (Matches Image 1) */}
            <View style={styles.greetingRow}>
              <View style={styles.greetingTextBox}>
                <Text style={[styles.dateCaption, { color: currentTheme.textMuted }]}>
                  THURSDAY, 14 NOVEMBER
                </Text>
                <Text style={[styles.greetingTitle, { color: currentTheme.text }]}>
                  Good morning,{'\n'}
                  <Text style={{ fontStyle: 'italic', fontWeight: '400' }}>Isabella.</Text>
                </Text>
              </View>

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Open profile and theme appearance"
                activeOpacity={0.8}
                onPress={() =>
                  navigation?.navigate('Profile', {
                    name: 'Isabella Rossi',
                    subtitle: 'Salon Owner & Director · ID OWN-0001',
                    caption: 'OWNER WORKSPACE',
                    initials: 'IR',
                  })
                }
                style={styles.profileAvatarBtn}
              >
                <LinearGradient
                  colors={gradients.logo}
                  locations={[0.2, 1]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.profileAvatarGradient}
                >
                  <Text style={styles.profileAvatarText}>IR</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

        {/* Business Pulse Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionCaption}>BUSINESS PULSE</Text>
          <TouchableOpacity
            onPress={() => navigation?.navigate('Finance')}
            activeOpacity={0.7}
          >
            <Text style={styles.sectionLink}>View finance</Text>
          </TouchableOpacity>
        </View>

        {/* 1. Hero Card: Gross Revenue */}
        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroHeaderRow}>
            <Text style={styles.heroLabel}>GROSS REVENUE (THIS MONTH)</Text>
            <View style={styles.badgeSuccess}>
              <Ionicons name="arrow-up" size={12} color={colors.white} />
              <Text style={styles.badgeSuccessText}>
                +{mockBusinessPulse.revenueChangePct}%
              </Text>
            </View>
          </View>
          <Text style={styles.heroAmount}>
            {formatRupee(mockBusinessPulse.revenueThisMonth)}
          </Text>
          <Text style={styles.heroSubtext}>+12.4% vs last month</Text>
        </LinearGradient>

        {/* 2. Owner Income Card */}
        <View style={styles.incomeCard}>
          <Text style={styles.statLabel}>OWNER INCOME</Text>
          <Text style={styles.incomeAmount}>
            {formatRupee(mockBusinessPulse.ownerIncome)}
          </Text>
          <Text style={styles.statSubtext}>After payroll & expenses</Text>
        </View>

        {/* 3. 2x2 Grid: Paid, Unpaid, Active Clients, Staff */}
        <View style={styles.statsGrid}>
          {/* Paid Tickets */}
          <View style={styles.statTile}>
            <View style={styles.statIconBadge}>
              <Ionicons name="receipt-outline" size={14} color={colors.purple} />
            </View>
            <Text style={styles.statLabel}>PAID TICKETS</Text>
            <Text style={styles.statNumber}>{mockBusinessPulse.paidTickets}</Text>
            <Text style={styles.statSubtext}>
              {formatRupee(mockBusinessPulse.paidCollected)} collected
            </Text>
          </View>

          {/* Unpaid Tickets (Darker Accent) */}
          <LinearGradient
            colors={gradients.cardDark}
            style={styles.statTileDark}
          >
            <View style={styles.statIconBadgeDark}>
              <Ionicons name="alert-circle-outline" size={14} color={colors.white} />
            </View>
            <Text style={styles.statLabelDark}>UNPAID TICKETS</Text>
            <Text style={styles.statNumberDark}>
              {mockBusinessPulse.unpaidTickets}
            </Text>
            <Text style={styles.statSubtextDark}>
              {formatRupee(mockBusinessPulse.unpaidOutstanding)} outstanding
            </Text>
          </LinearGradient>

          {/* Active Clients */}
          <TouchableOpacity
            style={styles.statTile}
            activeOpacity={0.7}
            onPress={() => {
              setVisibleClientsCount(3);
              setIsClientsModalOpen(true);
            }}
          >
            <View style={styles.statIconBadge}>
              <Ionicons name="people-outline" size={14} color={colors.purple} />
            </View>
            <Text style={styles.statLabel}>ACTIVE CLIENTS</Text>
            <Text style={styles.statNumber}>
              {mockBusinessPulse.activeClients.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.statSubtext}>+2.3% this month</Text>
          </TouchableOpacity>

          {/* Total Staff */}
          <View style={styles.statTile}>
            <View style={styles.statIconBadge}>
              <Ionicons name="sparkles-outline" size={14} color={colors.purple} />
            </View>
            <Text style={styles.statLabel}>TOTAL STAFF</Text>
            <Text style={styles.statNumber}>{mockBusinessPulse.totalStaff}</Text>
            <Text style={styles.statSubtext}>
              {mockBusinessPulse.staffActiveToday} active today
            </Text>
          </View>
        </View>

        {/* Live Schedule Header */}
        <View style={[styles.sectionHeader, { marginTop: spacing.lg }]}>
          <Text style={styles.sectionCaption}>LIVE SCHEDULE</Text>
          <View style={styles.pillBadge}>
            <Text style={styles.pillBadgeText}>3 of 18</Text>
          </View>
        </View>
        <Text style={styles.scheduleSubtitle}>Coming up</Text>

        {/* Live Appointments List */}
        {mockLiveSchedule.map((item) => (
          <View key={item.id} style={styles.appointmentRow}>
            <View style={styles.timeBlock}>
              <Text style={styles.timeText}>{item.time}</Text>
            </View>
            <View style={styles.appointmentInfo}>
              <Text style={styles.clientName}>{item.clientName}</Text>
              <Text style={styles.serviceText}>
                {item.serviceName} ·{' '}
                <Text style={{ color: colors.purple }}>{item.staffName}</Text>
              </Text>
            </View>
            <TouchableOpacity style={styles.moreButton}>
              <Ionicons
                name="ellipsis-horizontal"
                size={16}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          </View>
        ))}
          </>
        )}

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
          <View style={styles.modalSheet}>
            {/* Sheet Handle */}
            <View style={styles.sheetHandle} />

            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <Text style={styles.modalEyebrow}>CLIENT DIRECTORY</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                  <Text style={styles.modalTitle}>Active Clients</Text>
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>
                      {mockBusinessPulse.activeClients.toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Top Right: WhatsApp Reminder + Close */}
              <View style={styles.modalHeaderRight}>
               

                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setIsClientsModalOpen(false)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={18} color={colors.plumDeep} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Sub-header info */}
            <View style={styles.modalSubHeader}>
              <Text style={styles.modalSubHeaderText}>
                Showing {Math.min(visibleClientsCount, mockActiveCustomers.length)} of {mockActiveCustomers.length} active clients
              </Text>
              <Text style={styles.modalGrowthText}>+2.3% this month</Text>
            </View>

            {/* Customer List */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.customerListContent}
            >
              {mockActiveCustomers.slice(0, visibleClientsCount).map((client) => (
                <View key={client.id} style={styles.customerCard}>
                  {/* Avatar Initials */}
                  <View style={styles.customerAvatar}>
                    <Text style={styles.customerAvatarText}>{client.initials}</Text>
                  </View>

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

                    <Text style={styles.customerServiceText}>
                      {client.lastService}
                    </Text>

                    <View style={styles.customerMetaRow}>
                      <Ionicons name="time-outline" size={12} color={colors.textMuted} />
                      <Text style={styles.customerMetaText}>
                        Last visit: {client.lastVisit} · {client.totalVisits} visits
                      </Text>
                    </View>

                    {client.pendingReminder && (
                      <View style={styles.reminderHintRow}>
                        <Ionicons name="notifications-outline" size={11} color={colors.purple} />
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
              {visibleClientsCount < mockActiveCustomers.length ? (
                <TouchableOpacity
                  style={styles.loadMoreButton}
                  activeOpacity={0.8}
                  onPress={() =>
                    setVisibleClientsCount((prev) =>
                      Math.min(prev + 3, mockActiveCustomers.length)
                    )
                  }
                >
                  <Text style={styles.loadMoreButtonText}>
                    Load More ({mockActiveCustomers.length - visibleClientsCount} remaining)
                  </Text>
                  <Ionicons
                    name="chevron-down"
                    size={16}
                    color={colors.purple}
                    style={{ marginLeft: 6 }}
                  />
                </TouchableOpacity>
              ) : (
                <View style={styles.allLoadedBox}>
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color="#10B981"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.allLoadedText}>
                    All {mockActiveCustomers.length} active clients loaded
                  </Text>
                </View>
              )}

              <View style={{ height: 24 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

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
    greetingSection: {
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    dateCaption: {
      ...typography.captionTracked,
      color: theme.textMuted,
      marginBottom: spacing.xs,
    },
    greetingTitle: {
      ...typography.serifH1,
      color: theme.text,
      fontSize: 28,
      lineHeight: 34,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    sectionCaption: {
      ...typography.captionTracked,
      color: theme.textMuted,
    },
    sectionLink: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.accent,
    },
    heroCard: {
      borderRadius: radius.card,
      padding: spacing.lg,
      marginBottom: spacing.md,
    },
    heroHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    heroLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: 'rgba(255,255,255,0.7)',
      letterSpacing: 1.5,
    },
    badgeSuccess: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.pill,
    },
    badgeSuccessText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.white,
      marginLeft: 2,
    },
    heroAmount: {
      fontSize: 32,
      fontWeight: '700',
      color: colors.white,
      marginBottom: 4,
    },
    heroSubtext: {
      fontSize: 12,
      color: 'rgba(255,255,255,0.7)',
    },
    incomeCard: {
      backgroundColor: theme.surface,
      borderRadius: radius.card,
      padding: spacing.lg,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    statLabel: {
      fontSize: 10,
      fontWeight: '700',
      color: theme.textMuted,
      letterSpacing: 1.5,
      marginBottom: 4,
    },
    incomeAmount: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.text,
      marginBottom: 2,
    },
    statSubtext: {
      fontSize: 11,
      color: theme.textMuted,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    statTile: {
      width: '48%',
      backgroundColor: theme.surface,
      borderRadius: radius.card,
      padding: spacing.md,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    statTileDark: {
      width: '48%',
      borderRadius: radius.card,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    statIconBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.accentSoft,
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'flex-end',
      marginBottom: -16,
    },
    statIconBadgeDark: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: 'rgba(255,255,255,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'flex-end',
      marginBottom: -16,
    },
    statNumber: {
      fontSize: 22,
      fontWeight: '700',
      color: theme.text,
      marginBottom: 2,
    },
    statLabelDark: {
      fontSize: 10,
      fontWeight: '700',
      color: 'rgba(255,255,255,0.7)',
      letterSpacing: 1.5,
      marginBottom: 4,
    },
    statNumberDark: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.white,
      marginBottom: 2,
    },
    statSubtextDark: {
      fontSize: 11,
      color: 'rgba(255,255,255,0.7)',
    },
    scheduleSubtitle: {
      ...typography.serifH2,
      color: theme.text,
      fontSize: 20,
      marginBottom: spacing.md,
    },
    pillBadge: {
      backgroundColor: colors.purple,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.pill,
    },
    pillBadgeText: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.white,
    },
    appointmentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      padding: spacing.md,
      borderRadius: radius.card,
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    timeBlock: {
      backgroundColor: theme.accentSoft,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      marginRight: spacing.md,
    },
    timeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.accent,
    },
    appointmentInfo: {
      flex: 1,
    },
    clientName: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.text,
      marginBottom: 2,
    },
    serviceText: {
      fontSize: 12,
      color: theme.textMuted,
    },
    moreButton: {
      padding: spacing.xs,
    },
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
    modalSheet: {
      backgroundColor: theme.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      maxHeight: '82%',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      paddingBottom: spacing.lg,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -6 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 12,
    },
    sheetHandle: {
      width: 44,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.divider,
      alignSelf: 'center',
      marginBottom: spacing.sm,
    },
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
    modalEyebrow: {
      ...typography.captionTracked,
      fontSize: 10,
      color: theme.accent,
    },
    modalTitle: {
      ...typography.serifH1,
      fontSize: 22,
      color: theme.text,
    },
    countBadge: {
      backgroundColor: theme.accentSoft,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.pill,
      marginLeft: 8,
    },
    countBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.accent,
    },
    modalHeaderRight: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    whatsappReminderBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#25D366',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: radius.pill,
      marginRight: 8,
      shadowColor: '#25D366',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 3,
    },
    whatsappReminderText: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '700',
      marginLeft: 4,
    },
    modalCloseBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.surface,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.divider,
    },
    modalSubHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: spacing.xs,
      marginBottom: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.divider,
    },
    modalSubHeaderText: {
      fontSize: 12,
      color: theme.textMuted,
    },
    modalGrowthText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#10B981',
    },
    customerListContent: {
      paddingBottom: spacing.md,
    },
    customerCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: radius.card,
      padding: spacing.md,
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    customerAvatar: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: theme.accentSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.md,
    },
    customerAvatarText: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.accent,
    },
    customerInfo: {
      flex: 1,
      marginRight: spacing.sm,
    },
    customerNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 2,
    },
    customerName: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.text,
      marginRight: 6,
    },
    clientTag: {
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: radius.pill,
    },
    clientTagText: {
      fontSize: 9,
      fontWeight: '700',
    },
    clientTagVip: {
      backgroundColor: '#FDF2E9',
    },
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
    customerServiceText: {
      fontSize: 12,
      color: theme.textMuted,
      marginBottom: 3,
    },
    customerMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 2,
    },
    customerMetaText: {
      fontSize: 11,
      color: theme.textMuted,
      marginLeft: 4,
    },
    reminderHintRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.accentSoft,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      marginTop: 3,
      alignSelf: 'flex-start',
    },
    reminderHintText: {
      fontSize: 10,
      color: theme.accent,
      fontWeight: '600',
      marginLeft: 4,
    },
    clientWhatsappBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: '#E7FCE9',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: '#C2F3C8',
    },
    loadMoreButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.accentSoft,
      paddingVertical: 12,
      borderRadius: radius.lg,
      marginTop: spacing.xs,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    loadMoreButtonText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.accent,
    },
    allLoadedBox: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      marginTop: spacing.xs,
    },
    allLoadedText: {
      fontSize: 12,
      color: theme.textMuted,
      fontWeight: '500',
    },
    /* Greeting Row & Profile Avatar Styles */
    greetingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    greetingTextBox: {
      flex: 1,
    },
    profileAvatarBtn: {
      marginLeft: spacing.md,
      borderRadius: 26,
      shadowColor: '#2B0A3B',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
      elevation: 6,
    },
    profileAvatarGradient: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileAvatarText: {
      fontFamily: fonts.sansBold,
      fontSize: 16,
      color: '#FFFFFF',
    },
  });
