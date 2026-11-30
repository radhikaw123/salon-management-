import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, gradients, fonts, spacing, radius, typography, useTheme, type AppTheme } from '../../../shared/theme';
import { SalonHeader } from '../../../shared/components/SalonHeader';
import {
  mockStaffDirectory,
  mockMayaSchedule,
  StaffMember,
} from '../../../shared/api/mockData';

const STAFF_ROLES = [
  'Senior Stylist',
  'Skin Specialist',
  'Nail Artist',
  'Master Makeup Artist',
  'Esthetician',
  'Hair Colorist',
];

const SHIFT_OPTIONS = [
  '9:00 AM - 5:00 PM',
  '10:00 AM - 6:00 PM',
  '12:00 PM - 8:00 PM',
];

export const StaffScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [activeSegment, setActiveSegment] = useState<'team' | 'schedule'>('team');
  const [expandedStaffId, setExpandedStaffId] = useState<string | null>('st_1');
  const [staffList, setStaffList] = useState<StaffMember[]>(mockStaffDirectory);

  // Add Staff Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [roleInput, setRoleInput] = useState(STAFF_ROLES[0]);
  const [phoneInput, setPhoneInput] = useState('');
  const [shiftInput, setShiftInput] = useState(SHIFT_OPTIONS[0]);
  const [commissionInput, setCommissionInput] = useState('20%');

  const toggleExpand = (id: string) => {
    setExpandedStaffId(expandedStaffId === id ? null : id);
  };

  const handleAddStaffMember = () => {
    if (!nameInput.trim()) return;

    const parts = nameInput.trim().split(' ');
    const initials = parts.length > 1
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : parts[0].slice(0, 2).toUpperCase();

    const newMember: StaffMember = {
      id: `st_${Date.now()}`,
      name: nameInput.trim(),
      role: roleInput,
      bookingsThisMonth: 0,
      initials,
    };

    setStaffList([newMember, ...staffList]);
    setNameInput('');
    setPhoneInput('');
    setIsAddModalOpen(false);
  };

  return (
    <View style={styles.screen}>
      <SalonHeader
        rightActionIcon="add"
        rightActionVariant="dark"
        onRightActionPress={() => setIsAddModalOpen(true)}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Title & Profile Avatar */}
        <View style={styles.headerSectionRow}>
          <View style={styles.headerTextBox}>
            <Text style={styles.caption}>PEOPLE & PERFORMANCE</Text>
            <Text style={styles.title}>
              Your <Text style={{ fontStyle: 'italic', fontWeight: '400' }}>dream team.</Text>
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

        {/* Segmented Control */}
        <View style={styles.segmentedContainer}>
          <TouchableOpacity
            style={[
              styles.segmentTab,
              activeSegment === 'team' && styles.segmentTabActive,
            ]}
            onPress={() => setActiveSegment('team')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.segmentText,
                activeSegment === 'team' && styles.segmentTextActive,
              ]}
            >
              Team
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentTab,
              activeSegment === 'schedule' && styles.segmentTabActive,
            ]}
            onPress={() => setActiveSegment('schedule')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.segmentText,
                activeSegment === 'schedule' && styles.segmentTextActive,
              ]}
            >
              Schedule
            </Text>
          </TouchableOpacity>
        </View>

        {/* 1. Team View */}
        {activeSegment === 'team' ? (
          <View>
            {/* Utilization Hero Card */}
            <LinearGradient
              colors={gradients.hero}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.utilizationCard}
            >
              <View style={styles.utilizationLeft}>
                <Text style={styles.utilLabel}>TEAM UTILIZATION</Text>
                <Text style={styles.utilNumber}>84%</Text>
                <Text style={styles.utilSubtext}>+5% this month</Text>
              </View>

              {/* Progress Ring Visual */}
              <View style={styles.ringOuter}>
                <View style={styles.ringInner}>
                  <Text style={styles.ringText}>84%</Text>
                </View>
              </View>
            </LinearGradient>

            {/* Team Directory Header */}
            <View style={styles.directoryHeaderRow}>
              <View>
                <Text style={styles.subCaption}>TEAM DIRECTORY</Text>
                <Text style={styles.subTitle}>{staffList.length} salon professionals</Text>
              </View>
              <TouchableOpacity onPress={() => setIsAddModalOpen(true)}>
                <Text style={styles.manageRolesLink}>+ Add member</Text>
              </TouchableOpacity>
            </View>

            {/* Staff List with Navigation to New Bookings Page */}
            {staffList.map((member) => (
              <TouchableOpacity
                key={member.id}
                style={styles.staffRow}
                activeOpacity={0.7}
                onPress={() =>
                  navigation?.navigate('StaffBookingsDetail', {
                    staffId: member.id,
                    staffName: member.name,
                    staffRole: member.role,
                    initials: member.initials,
                    totalBookings: member.bookingsThisMonth,
                  })
                }
              >
                <View style={styles.staffAvatar}>
                  <Text style={styles.staffInitials}>{member.initials}</Text>
                </View>
                <View style={styles.staffInfo}>
                  <Text style={styles.staffName}>{member.name}</Text>
                  <Text style={styles.staffRole}>{member.role}</Text>
                </View>
                <View style={styles.bookingsPill}>
                  <Text style={styles.bookingsCount}>
                    {member.bookingsThisMonth} bookings
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={14}
                    color={theme.textMuted}
                    style={{ marginLeft: 4 }}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          /* 2. Schedule View */
          <View>
            <View style={styles.scheduleCard}>
              <View style={styles.scheduleHeaderRow}>
                <View>
                  <Text style={styles.subCaption}>20 - 26 NOVEMBER</Text>
                  <Text style={styles.subTitle}>Weekly allocation</Text>
                </View>
                <View style={styles.weekArrowRow}>
                  <TouchableOpacity style={styles.arrowCircle}>
                    <Ionicons name="chevron-back" size={14} color={theme.text} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.arrowCircle}>
                    <Ionicons name="chevron-forward" size={14} color={theme.text} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Expandable Staff Member Schedule */}
              {mockStaffDirectory.slice(0, 3).map((member) => {
                const isExpanded = expandedStaffId === member.id;
                return (
                  <View key={member.id} style={styles.expandableBlock}>
                    <TouchableOpacity
                      style={styles.expandableHeader}
                      onPress={() => toggleExpand(member.id)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.staffSmallAvatar}>
                        <Text style={styles.staffSmallInitials}>
                          {member.initials}
                        </Text>
                      </View>
                      <Text style={styles.expandableName}>{member.name}</Text>
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={theme.accent}
                      />
                    </TouchableOpacity>

                    {isExpanded && (
                      <View style={styles.shiftsContainer}>
                        {mockMayaSchedule.map((shift) => (
                          <View key={shift.day} style={styles.shiftRow}>
                            <Text style={styles.shiftDay}>{shift.day}</Text>
                            <Text style={styles.shiftHours}>{shift.hours}</Text>
                            <Text style={styles.shiftClients}>
                              {shift.clients} clients
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ============================================================ */}
      {/* MODAL: ADD NEW STAFF MEMBER                                  */}
      {/* ============================================================ */}
      <Modal visible={isAddModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {/* Header */}
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalEyebrow}>PEOPLE & ONBOARDING</Text>
                <Text style={styles.modalTitle}>Add team member</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setIsAddModalOpen(false)}
              >
                <Ionicons name="close" size={18} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 520 }}>
              {/* Full Name */}
              <Text style={styles.inputLabel}>FULL NAME</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Sophia Clark"
                placeholderTextColor={theme.textMuted}
                value={nameInput}
                onChangeText={setNameInput}
              />

              {/* Role Selection */}
              <Text style={styles.inputLabel}>SPECIALIZATION / ROLE</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.roleChoiceScroll}
              >
                {STAFF_ROLES.map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.choicePill,
                      roleInput === role && styles.choicePillActive,
                    ]}
                    onPress={() => setRoleInput(role)}
                  >
                    <Text
                      style={[
                        styles.choicePillText,
                        roleInput === role && styles.choicePillTextActive,
                      ]}
                    >
                      {role}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Phone / Contact */}
              <View style={styles.inputHeaderRow}>
                <Text style={styles.inputLabel}>PHONE / CONTACT</Text>
                <Text style={styles.optionalBadge}>optional</Text>
              </View>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. +91 98765 43210"
                placeholderTextColor={theme.textMuted}
                value={phoneInput}
                onChangeText={setPhoneInput}
                keyboardType="phone-pad"
              />

              {/* Working Shift Timing */}
              <Text style={styles.inputLabel}>WORKING SHIFT</Text>
              <View style={styles.chipsRow}>
                {SHIFT_OPTIONS.map((shift) => (
                  <TouchableOpacity
                    key={shift}
                    style={[
                      styles.chip,
                      shiftInput === shift && styles.chipActive,
                    ]}
                    onPress={() => setShiftInput(shift)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        shiftInput === shift && styles.chipTextActive,
                      ]}
                    >
                      {shift}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Commission Rate */}
              <Text style={styles.inputLabel}>COMMISSION RATE</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. 20%"
                placeholderTextColor={theme.textMuted}
                value={commissionInput}
                onChangeText={setCommissionInput}
              />

              {/* Modal Action Buttons */}
              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={styles.btnSecondary}
                  onPress={() => setIsAddModalOpen(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.btnSecondaryText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnPrimary}
                  onPress={handleAddStaffMember}
                  activeOpacity={0.8}
                >
                  <Text style={styles.btnPrimaryText}>Add staff member</Text>
                </TouchableOpacity>
              </View>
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
    headerSectionRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    headerTextBox: {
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
    headerSection: {
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    caption: {
      ...typography.captionTracked,
      color: theme.textMuted,
      marginBottom: spacing.xs,
    },
    title: {
      ...typography.serifH1,
      fontSize: 28,
      color: theme.text,
    },
    segmentedContainer: {
      flexDirection: 'row',
      backgroundColor: theme.mode === 'dark' ? '#1F0B2B' : '#22062C',
      borderRadius: radius.pill,
      padding: 3,
      marginBottom: spacing.lg,
    },
    segmentTab: {
      flex: 1,
      paddingVertical: 9,
      alignItems: 'center',
      borderRadius: radius.pill,
    },
    segmentTabActive: {
      backgroundColor: theme.surface,
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 4,
      elevation: 2,
    },
    segmentText: {
      fontSize: 13,
      fontWeight: '600',
      color: 'rgba(255, 255, 255, 0.72)',
    },
    segmentTextActive: {
      color: theme.text,
      fontWeight: '700',
    },
    utilizationCard: {
      borderRadius: radius.card,
      padding: spacing.lg,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    utilizationLeft: {
      flex: 1,
    },
    utilLabel: {
      fontSize: 10,
      fontWeight: '700',
      color: 'rgba(255,255,255,0.7)',
      letterSpacing: 1.5,
      marginBottom: 4,
    },
    utilNumber: {
      fontSize: 32,
      fontWeight: '700',
      color: colors.white,
      marginBottom: 2,
    },
    utilSubtext: {
      fontSize: 12,
      color: 'rgba(255,255,255,0.7)',
    },
    ringOuter: {
      width: 68,
      height: 68,
      borderRadius: 34,
      borderWidth: 5,
      borderColor: 'rgba(255,255,255,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    ringInner: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: 'rgba(255,255,255,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    ringText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.white,
    },
    directoryHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginBottom: spacing.md,
    },
    subCaption: {
      ...typography.captionTracked,
      fontSize: 10,
      color: theme.textMuted,
      marginBottom: 2,
    },
    subTitle: {
      ...typography.serifH2,
      fontSize: 18,
      color: theme.text,
    },
    manageRolesLink: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.accent,
    },
    staffRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      padding: spacing.md,
      borderRadius: radius.card,
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    staffAvatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: theme.accentSoft,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.md,
    },
    staffInitials: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.accent,
    },
    staffInfo: {
      flex: 1,
    },
    staffName: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.text,
      marginBottom: 2,
    },
    staffRole: {
      fontSize: 12,
      color: theme.textMuted,
    },
    bookingsPill: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    bookingsCount: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textMuted,
    },
    scheduleCard: {
      backgroundColor: theme.surface,
      borderRadius: radius.card,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    scheduleHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    weekArrowRow: {
      flexDirection: 'row',
    },
    arrowCircle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.accentSoft,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: spacing.xs,
    },
    expandableBlock: {
      borderBottomWidth: 1,
      borderBottomColor: theme.divider,
      paddingVertical: spacing.md,
    },
    expandableHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    staffSmallAvatar: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.accentSoft,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.sm,
    },
    staffSmallInitials: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.accent,
    },
    expandableName: {
      flex: 1,
      fontSize: 14,
      fontWeight: '700',
      color: theme.text,
    },
    shiftsContainer: {
      backgroundColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.06)' : colors.lavender,
      borderRadius: radius.card,
      padding: spacing.md,
      marginTop: spacing.md,
    },
    shiftRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 5,
    },
    shiftDay: {
      width: 38,
      fontSize: 12,
      fontWeight: '700',
      color: theme.accent,
    },
    shiftHours: {
      flex: 1,
      fontSize: 12,
      color: theme.text,
    },
    shiftClients: {
      fontSize: 11,
      color: theme.textMuted,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalCard: {
      backgroundColor: theme.surface,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.lg,
      paddingBottom: Platform.OS === 'ios' ? 36 : spacing.xl,
      maxHeight: '90%',
    },
    modalHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing.md,
    },
    modalEyebrow: {
      ...typography.captionTracked,
      fontSize: 10,
      color: theme.textMuted,
      marginBottom: 2,
    },
    modalTitle: {
      ...typography.serifH2,
      fontSize: 22,
      color: theme.text,
    },
    modalCloseCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    inputLabel: {
      ...typography.captionTracked,
      fontSize: 10,
      color: theme.textMuted,
      marginBottom: 4,
    },
    inputHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    optionalBadge: {
      fontSize: 10,
      fontStyle: 'italic',
      color: theme.textMuted,
    },
    modalInput: {
      backgroundColor: theme.bg,
      borderRadius: radius.input,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      fontSize: 14,
      color: theme.text,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    roleChoiceScroll: {
      paddingBottom: spacing.sm,
      marginBottom: spacing.xs,
    },
    choicePill: {
      paddingHorizontal: spacing.md,
      paddingVertical: 7,
      borderRadius: radius.pill,
      backgroundColor: theme.bg,
      marginRight: spacing.xs,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    choicePillActive: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    choicePillText: {
      fontSize: 12,
      color: theme.text,
      fontWeight: '600',
    },
    choicePillTextActive: {
      color: colors.white,
    },
    chipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginBottom: spacing.md,
    },
    chip: {
      backgroundColor: theme.bg,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    chipActive: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    chipText: {
      fontSize: 11,
      color: theme.text,
      fontWeight: '600',
    },
    chipTextActive: {
      color: colors.white,
    },
    modalButtonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: spacing.md,
      gap: 12,
    },
    btnSecondary: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: radius.pill,
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.accent,
      alignItems: 'center',
    },
    btnSecondaryText: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.accent,
    },
    btnPrimary: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: radius.pill,
      backgroundColor: theme.accent,
      alignItems: 'center',
    },
    btnPrimaryText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.white,
    },
  });
