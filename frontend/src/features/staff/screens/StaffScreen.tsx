import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  TouchableOpacity,
  Modal,
  TextInput,
  Platform,
  Linking,
  Alert,
  StatusBar,
} from 'react-native';
import { listEmployees, createEmployee, updateEmployee, deleteEmployee, type Employee } from '../../../shared/services/employee.service';
import { getErrorMessage } from '../../../shared/services/auth.service';
import { Ionicons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, brand, fonts, spacing, radius, typography, useTheme, type AppTheme } from '../../../shared/theme';
import { OwnerWorkspaceHeader } from '../../../shared/components/OwnerWorkspaceHeader';
import { GradientText } from '../../../shared/components/GradientText';
import { SegmentedToggle } from '../../../shared/components/SegmentedToggle';
import {
  mockStaffDirectory,
  mockMayaSchedule,
  StaffMember,
} from '../../../shared/api/mockData';

const PRIMARY_ROLES = ['Reception', 'Staff'] as const;
type StaffSegment = 'team' | 'credentials' | 'schedule';
const STAFF_SEGMENTS: { key: StaffSegment; label: string }[] = [
  { key: 'team', label: 'Team' },
  { key: 'credentials', label: 'Credentials' },
  { key: 'schedule', label: 'Schedule' },
];
type PrimaryRole = (typeof PRIMARY_ROLES)[number];

const STAFF_SPECIALIZATIONS = ['Senior Stylist', 'Hair Stylist', 'Nail Stylist', 'Makeup Artist', 'Skin Specialist', 'Colorist'];

const SHIFT_OPTIONS = [
  '9:00 AM - 5:00 PM',
  '10:00 AM - 6:00 PM',
  '12:00 PM - 8:00 PM',
];

type EditableStaffMember = StaffMember & Pick<Employee, 'workingShift' | 'commissionPct' | 'monthlyIncome'>;

const toMember = (e: Employee): EditableStaffMember => {
  const parts = e.name.trim().split(' ');
  const initials = parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : parts[0].slice(0, 2).toUpperCase();
  return {
    id: e.id,
    name: e.name,
    initials,
    role: e.role === 'RECEPTION' ? 'Reception' : 'Staff',
    specialization: e.role === 'STAFF' ? e.specialization : undefined,
    bookingsThisMonth: 0,
    loginId: e.loginId,
    phone: e.phone,
    email: e.email,
    password: '', // passwords are stored hashed and never sent back
    isActive: e.isActive,
    workingShift: e.workingShift,
    commissionPct: e.commissionPct,
    monthlyIncome: e.monthlyIncome,
  };
};

export const StaffScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const dark = theme.mode === 'dark';
const ph = theme.mode === 'color' ? brand.rose : theme.textMuted;    // placeholder color
const onGrad = dark ? '#000000' : '#FFFFFF';         // text on gradient fills
const grad = (theme.mode === 'color'
  ? ['#C27D88', '#6b4a3a', '#B56B78']
  : dark ? ['#FFFFFF', '#FFFFFF'] : theme.buttonGradient) as unknown as readonly [string, string, ...string[]];
const dayDark = theme.mode === 'color' ? brand.purple : dark ? '#FFFFFF' : '#111111';
const onDay = dark ? '#000000' : '#FFFFFF';
  const GradFill = () => (
  <LinearGradient
    colors={grad}
    start={{ x: 0, y: 0.5 }}
    end={{ x: 1, y: 0.5 }}
    style={[StyleSheet.absoluteFill, { borderRadius: radius.pill }]}
  />
);

  const insets = useSafeAreaInsets();
  const [activeSegment, setActiveSegment] = useState<StaffSegment>('team');
  const [expandedStaffId, setExpandedStaffId] = useState<string | null>('st_1');
  const [customSpecs, setCustomSpecs] = useState<string[]>([]);
  const [customAddSpec, setCustomAddSpec] = useState('');
  const [customEditSpec, setCustomEditSpec] = useState('');
  const [staffList, setStaffList] = useState<EditableStaffMember[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    listEmployees()
      .then((list) => alive && setStaffList(list.map(toMember)))
      .catch((e) => Alert.alert('Could not load team', getErrorMessage(e)))
      .finally(() => alive && setLoadingTeam(false));
    return () => { alive = false; };
  }, []);

  const [credFilter, setCredFilter] = useState<'all' | 'reception' | 'staff' | 'active'>('all');

  // Edit Staff Credentials State
  const [editingMember, setEditingMember] = useState<EditableStaffMember | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<PrimaryRole>('Reception');
  const [editSpecialization, setEditSpecialization] = useState('');
  const [editLoginId, setEditLoginId] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editShowPassword, setEditShowPassword] = useState(false);
  const [editShift, setEditShift] = useState('');
  const [editCommission, setEditCommission] = useState('');
  const [editIncome, setEditIncome] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);

  // Add Staff Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [roleInput, setRoleInput] = useState<PrimaryRole>('Reception');
  const [staffSpecialization, setStaffSpecialization] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [customLoginId, setCustomLoginId] = useState('');
  const [passwordInput, setPasswordInput] = useState('Sal@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [shiftInput, setShiftInput] = useState(SHIFT_OPTIONS[0]);
  const [commissionInput, setCommissionInput] = useState('20%');
  const [incomeInput, setIncomeInput] = useState('');
  // Success Created Credentials Modal State
  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    loginId: string;
    password: string;
    phone: string;
    role: string;
  } | null>(null);

  // Auto-generate Login ID (Option 3: Name + Mobile + Email)
  const autoGeneratedId = useMemo(() => {
    const cleanName = nameInput.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanDigits = phoneInput.replace(/\D/g, '');
    const phoneSuffix = cleanDigits.length >= 4 ? cleanDigits.slice(-4) : cleanDigits;
    const emailPrefix = emailInput.includes('@')
      ? emailInput.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5)
      : '';

    const parts = [cleanName, phoneSuffix, emailPrefix].filter(Boolean);
    return parts.join('_');
  }, [nameInput, phoneInput, emailInput]);

  const effectiveLoginId = customLoginId.trim() || autoGeneratedId;

  const handleGeneratePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rand = '';
    for (let i = 0; i < 4; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPasswordInput(`Sal@${rand}`);
  };

  const handleShareOnWhatsApp = (cred: { name: string; loginId: string; password: string; phone: string }) => {
    const message = encodeURIComponent(
      `Hello ${cred.name},\n\nWelcome to Salonova! Your employee login credentials have been created:\n\n📱 Login ID: ${cred.loginId}\n🔑 Password: ${cred.password}\n\nPlease log in to access your appointments and shift schedule.`
    );
    const cleanPhone = cred.phone.replace(/\D/g, '');
    const url = cleanPhone ? `whatsapp://send?phone=${cleanPhone}&text=${message}` : `whatsapp://send?text=${message}`;

    Linking.openURL(url).catch(() => {
      Alert.alert('WhatsApp Error', 'Could not open WhatsApp on this device.');
    });
  };

  const handleOpenEditModal = (member: EditableStaffMember) => {
    setEditingMember(member);
    setEditName(member.name);
    setEditPhone(member.phone || '');
    setEditEmail(member.email || '');
    const isReception = member.role.toLowerCase().includes('reception');
    setEditRole(isReception ? 'Reception' : 'Staff');
    setEditSpecialization(isReception ? '' : (member.specialization ?? ''));
    setCustomEditSpec('');
    setEditLoginId(member.loginId || '');
    setEditPassword('');
    setEditShowPassword(false);
    setEditShift(member.workingShift ?? '');
    setEditCommission(String(member.commissionPct ?? ''));
    setEditIncome(String(member.monthlyIncome ?? ''));
    setEditIsActive(member.isActive !== false);
  };

  const handleDelete = (member: EditableStaffMember) => {
  Alert.alert('Delete member', `Remove ${member.name}? They will no longer be able to log in.`, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Delete',
      style: 'destructive',
      onPress: async () => {
        try {
          await deleteEmployee(member.id);
          setStaffList((prev) => prev.filter((m) => m.id !== member.id));
        } catch (e) {
          Alert.alert('Could not delete', getErrorMessage(e));
        }
      },
    },
  ]);
};

  const handleGenerateEditPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rand = '';
    for (let i = 0; i < 4; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setEditPassword(`Sal@${rand}`);
  };

  const handleSaveEditCredentials = async () => {
    if (!editingMember || saving) return;
    if (!editName.trim()) return Alert.alert('Required', 'Staff member name cannot be empty.');
    if (editPassword && editPassword.length < 8) {
      return Alert.alert('Password too short', 'Use at least 8 characters, or leave it blank to keep the current one.');
    }
    const commission = editCommission.replace(/%$/, '').trim();
    const income = editIncome.replace(/[₹,]/g, '').trim();
    if (commission && (!Number.isFinite(Number(commission)) || Number(commission) < 0 || Number(commission) > 100)) {
      return Alert.alert('Invalid commission', 'Enter a rate between 0 and 100.');
    }
    if (income && (!Number.isFinite(Number(income)) || Number(income) < 0)) {
      return Alert.alert('Invalid income', 'Enter a nonnegative amount.');
    }
    setSaving(true);
    try {
      const updated = await updateEmployee(editingMember.id, {
        name: editName.trim(),
        role: editRole === 'Reception' ? 'RECEPTION' : 'STAFF',
        specialization: editRole === 'Staff' ? editSpecialization : '',
        phone: editPhone.trim(),
        email: editEmail.trim(),
        loginId: editLoginId.trim(),
        isActive: editIsActive,
        ...(editShift ? { workingShift: editShift } : {}),
        ...(commission ? { commissionPct: Number(commission) } : {}),
        ...(income ? { monthlyIncome: Number(income) } : {}),
        ...(editPassword ? { password: editPassword } : {}),
      });
      const member = toMember(updated);
      setStaffList((prev) => prev.map((m) => (m.id === member.id ? { ...member, bookingsThisMonth: m.bookingsThisMonth } : m)));
      setEditingMember(null);
      if (editPassword) {
        // show the new password once so it can be shared
        setCreatedCredentials({ name: member.name, loginId: member.loginId || '', password: editPassword, phone: editPhone.trim(), role: member.role });
      } else {
        Alert.alert('Credentials Updated', `${member.name}'s access has been saved.`);
      }
    } catch (e) {
      Alert.alert('Could not save', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const filteredCredStaff = useMemo(() => {
    return staffList.filter((m) => {
      if (credFilter === 'active') return m.isActive !== false;
      if (credFilter === 'reception') return m.role.toLowerCase().includes('reception');
      if (credFilter === 'staff') return !m.role.toLowerCase().includes('reception');
      return true;
    });
  }, [staffList, credFilter]);
const teamStaff = useMemo(
  () => staffList.filter((m) => !m.role.toLowerCase().includes('reception')),
  [staffList],
);
  const toggleExpand = (id: string) => {
    setExpandedStaffId(expandedStaffId === id ? null : id);
  };

  const handleAddStaffMember = async () => {
    if (saving) return;
    if (!nameInput.trim()) return Alert.alert('Required', 'Please enter staff member name.');
    if (!phoneInput.trim() || !emailInput.trim()) return Alert.alert('Required', 'Phone and email are required.');
    if (!effectiveLoginId) return Alert.alert('Required', 'Login ID is empty.');
    const finalPassword = passwordInput.trim();
    if (finalPassword.length < 8) return Alert.alert('Password too short', 'Use at least 8 characters.');

    const pct = parseFloat(commissionInput.replace('%', ''));
        const income = parseFloat(incomeInput.replace(/[^0-9.]/g, ''));
    setSaving(true);
    try {
      const created = await createEmployee({
        name: nameInput.trim(),
        role: roleInput === 'Reception' ? 'RECEPTION' : 'STAFF',
        specialization: roleInput === 'Staff' && staffSpecialization ? staffSpecialization : undefined,
        phone: phoneInput.trim(),
        email: emailInput.trim(),
        loginId: effectiveLoginId,
        password: finalPassword,
        workingShift: shiftInput,
        commissionPct: Number.isFinite(pct) ? pct : 20,
        monthlyIncome: Number.isFinite(income) ? income : 0,
      });
      const member = toMember(created);
      setStaffList((prev) => [member, ...prev]);
      setIsAddModalOpen(false);
      setCreatedCredentials({ name: member.name, loginId: member.loginId || '', password: finalPassword, phone: phoneInput.trim(), role: member.role });
      setNameInput(''); setPhoneInput(''); setEmailInput(''); setCustomLoginId('');
      setPasswordInput('Sal@2026'); setRoleInput('Reception'); setStaffSpecialization(''); setCustomAddSpec('');
    } catch (e) {
      Alert.alert('Could not add team member', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle={theme.statusBar} />
      <OwnerWorkspaceHeader
        topInset={insets.top}
        eyebrow="PEOPLE & PERFORMANCE"
        title="Your dream team"
        subtitle="Team, access and weekly schedules"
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
      >


        <View style={styles.segmentedContainer}>
          <SegmentedToggle<StaffSegment>
            options={STAFF_SEGMENTS}
            value={activeSegment}
            onChange={setActiveSegment}
          />
        </View>

        {/* 1. Team View */}
        {activeSegment === 'team' && (
          <View>
            {/* Utilization Hero Card */}
            <LinearGradient
              colors={theme.mode === 'light' ? [theme.card, theme.card] : theme.buttonGradient}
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
              <View style={{ flex: 1 }}>
                <Text style={styles.subCaption}>TEAM DIRECTORY</Text>
                <GradientText colors={theme.headingGradient} style={styles.subTitle}>
                  Employees
                </GradientText>
              </View>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Add member" onPress={() => setIsAddModalOpen(true)} activeOpacity={0.8} hitSlop={10} style={styles.addBtnWrap}>
                <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.addBtnGradient}>
                  <Ionicons name="add" size={16} color={onGrad} style={{ marginRight: 2 }} />
                  <Text style={styles.addBtnText}>Add</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Staff list: name and bookings only */}
            {teamStaff.map((member) => (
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
                <LinearGradient
  colors={dark ? ['#FFFFFF', '#FFFFFF'] : theme.buttonGradient}
  start={{ x: 0.5, y: 0 }}
  end={{ x: 0.5, y: 1 }}
  style={styles.rowStripe}
/>
                <Text style={styles.staffName} numberOfLines={1}>
                  {member.name}
                </Text>
                <View style={styles.bookingsBox}>
                  <Text style={styles.bookingsCount}>{member.bookingsThisMonth}</Text>
                  <Text style={styles.bookingsLabel}>bookings</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={theme.text} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ============================================================ */}
        {/* 2. CREDENTIALS & ACCESS VIEW                                 */}
        {/* ============================================================ */}
        {activeSegment === 'credentials' && (
          <View>
            {/* Header & Quick Action */}
            <View style={styles.directoryHeaderRow}>
              <View>
                <Text style={styles.subCaption}>EMPLOYEE ACCESS</Text>
                <GradientText colors={theme.headingGradient} style={styles.subTitle}>Credentials & Logins</GradientText>
              </View>
            </View>

            {/* Filter Pills */}
            <View style={styles.credFilterRow}>
              {[
                { id: 'all', label: `All (${staffList.length})` },
                {
                  id: 'reception',
                  label: `Reception (${staffList.filter((s) => s.role.toLowerCase().includes('reception')).length})`,
                },
                {
                  id: 'staff',
                  label: `Staff (${staffList.filter((s) => !s.role.toLowerCase().includes('reception')).length})`,
                },
                {
                  id: 'active',
                  label: `Active (${staffList.filter((s) => s.isActive !== false).length})`,
                },
              ].map((f) => (
                <TouchableOpacity
                  key={f.id}
                  style={[styles.credFilterPill, credFilter === f.id && styles.credFilterPillActive]}
                  onPress={() => setCredFilter(f.id as any)}
                >
                  {credFilter === f.id && <GradFill />}
                  <Text style={[styles.credFilterPillText, credFilter === f.id && styles.credFilterPillTextActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* List of Staff Credentials Cards */}
           {filteredCredStaff.map((member) => {
  const isActive = member.isActive !== false;
  return (
    <TouchableOpacity
      key={member.id}
      style={[styles.credMemberCard, !isActive && styles.credMemberCardDisabled]}
      activeOpacity={0.8}
      onPress={() => handleOpenEditModal(member)}
    >
      <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.credAvatar}>
        <Text style={[styles.credInitials, { color: onGrad }]}>{member.initials}</Text>
      </LinearGradient>

      <View style={styles.credMemberInfo}>
  <View style={styles.credNameRow}>
    <Text style={styles.credMemberName} numberOfLines={1}>{member.name}</Text>
    <View style={[styles.statusBadge, { backgroundColor: isActive ? '#3E8E6B22' : '#A098A830' }]}>
      <Text style={[styles.statusBadgeText, { color: isActive ? '#2F7A58' : '#7A7084' }]}>
        {isActive ? 'ACTIVE' : 'DISABLED'}
      </Text>
    </View>
  </View>
  
  <Text style={styles.credMemberRole} numberOfLines={1}>{member.specialization || member.role}</Text>
</View>

      <View style={styles.credActions}>
  <TouchableOpacity hitSlop={10} onPress={() => handleOpenEditModal(member)}>
    <Feather name="edit-2" size={19} color={theme.text} />
  </TouchableOpacity>
  <TouchableOpacity hitSlop={10} onPress={() => handleDelete(member)}>
    <Feather name="trash-2" size={19} color={theme.mode === 'dark' ? '#FFFFFF' : theme.mode === 'light' ? '#000000' : '#C0444F'} />
  </TouchableOpacity>
</View>
    </TouchableOpacity>
  );
})}
          </View>
        )}

        {/* ============================================================ */}
        {/* 3. SCHEDULE VIEW                                             */}
        {/* ============================================================ */}
                {activeSegment === 'schedule' && (
          <View style={styles.scheduleCard}>
            <Text style={styles.subCaption}>20 - 26 NOVEMBER</Text>
            <Text style={styles.scheduleTitle}>This week</Text>

            {mockStaffDirectory
              .filter((m) => !m.role.toLowerCase().includes('reception'))
              .slice(0, 3)
              .map((member, idx) => {
                const isExpanded = expandedStaffId === member.id;
                return (
                  <View key={member.id} style={[styles.person, idx > 0 && styles.personDivider]}>
                    <TouchableOpacity style={styles.personHeader} onPress={() => toggleExpand(member.id)} activeOpacity={0.8}>
                      <LinearGradient
                        colors={grad}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={[styles.personAvatar, isExpanded && styles.personAvatarBig]}
                      >
                        <Text style={[styles.personInitials, { color: onGrad }]}>{member.initials}</Text>
                      </LinearGradient>
                      <Text style={[styles.personName, isExpanded && styles.personNameBig]} numberOfLines={1}>
                        {member.name}
                      </Text>
                      <View style={styles.chevBtn}>
                        <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={14} color={onDay} />
                      </View>
                    </TouchableOpacity>

                    {isExpanded && (
                      <View style={styles.dayList}>
                        {mockMayaSchedule.map((shift, i) => {
                          const darkRow = i % 2 === 0;
                          const txt = darkRow ? onDay : theme.text;
                          return (
                            <View key={shift.day} style={[styles.dayRow, { backgroundColor: darkRow ? dayDark : theme.surface }]}>
                              <Text style={[styles.dayName, { color: txt }]}>{shift.day}</Text>
                              <Text style={[styles.dayHours, { color: txt }]}>{shift.hours}</Text>
                              <Text style={[styles.dayClients, { color: txt }]}>{shift.clients} clients</Text>
                            </View>
                          );
                        })}
                      </View>
                    )}
                  </View>
                );
              })}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ============================================================ */}
      {/* MODAL: ADD NEW STAFF MEMBER                                  */}
      {/* ============================================================ */}
      <Modal visible={isAddModalOpen} transparent animationType="slide">
        <KeyboardAvoidingView style={styles.modalBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalCard}>
            {/* Header */}
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalEyebrow}>PEOPLE & ONBOARDING</Text>
                <Text style={styles.modalTitle}>Add team member</Text>
              </View>
              <TouchableOpacity style={styles.modalCloseCircle} onPress={() => setIsAddModalOpen(false)}>
                <Ionicons name="close" size={18} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: 520, flexShrink: 1 }}>
              {/* Full Name */}
              <Text style={styles.inputLabel}>FULL NAME</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Sophia Clark"
                placeholderTextColor={ph}
                value={nameInput}
                onChangeText={setNameInput}
              />

              {/* Role Selection (2 Options: Reception & Staff) */}
              <Text style={styles.inputLabel}>ROLE</Text>
              <View style={styles.roleSegmentRow}>
                {PRIMARY_ROLES.map((role) => {
                  const isSelected = roleInput === role;
                  return (
                    <TouchableOpacity
                      key={role}
                      style={[styles.roleSegmentBtn, isSelected && styles.roleSegmentBtnActive]}
                      onPress={() => setRoleInput(role)}
                      activeOpacity={0.8}
                    >
                      {isSelected && <GradFill />}
                      <Feather
                        name={role === 'Reception' ? 'clipboard' : 'user'}
                        size={14}
                        color={isSelected ? onGrad : theme.accent}
                        style={{ marginRight: 6 }}
                      />
                      <Text style={[styles.roleSegmentText, isSelected && styles.roleSegmentTextActive]}>{role}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {roleInput === 'Staff' && (
                <View style={styles.specializationBlock}>
                  <Text style={styles.inputLabel}>STAFF SPECIALIZATION</Text>
                  <View style={styles.specGrid}>
                    {Array.from(new Set([...STAFF_SPECIALIZATIONS, ...customSpecs,
                      ...staffList.map((member) => member.specialization ?? ''), staffSpecialization])).filter(Boolean).map((spec) => (
                      <TouchableOpacity key={spec} accessibilityRole="button"
                        accessibilityState={{ selected: staffSpecialization === spec }}
                        style={[styles.choicePill, staffSpecialization === spec && styles.choicePillActive]}
                        onPress={() => setStaffSpecialization(spec)}>
                        {staffSpecialization === spec && <GradFill />}
                        <Text style={[styles.choicePillText, staffSpecialization === spec && styles.choicePillTextActive]}>{spec}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TextInput style={styles.modalInput} value={customAddSpec} onChangeText={setCustomAddSpec}
                    placeholder="Custom specialization" placeholderTextColor={ph} maxLength={60} />
                  <TouchableOpacity accessibilityRole="button" disabled={!customAddSpec.trim()}
                    onPress={() => {
                      const name = customAddSpec.trim();
                      if (!name) return;
                      const match = [...STAFF_SPECIALIZATIONS, ...customSpecs, ...staffList.map((m) => m.specialization ?? '')]
                        .find((spec) => spec.toLowerCase() === name.toLowerCase());
                      if (!match) setCustomSpecs((current) => [...current, name]);
                      setStaffSpecialization(match ?? name);
                      setCustomAddSpec('');
                    }}>
                    <Text style={[styles.choicePillText, { opacity: customAddSpec.trim() ? 1 : 0.5, paddingVertical: 10 }]}>+ Add and select specialization</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Phone / Contact */}
              <View style={styles.inputHeaderRow}>
                <Text style={styles.inputLabel}>PHONE / CONTACT</Text>
                <Text style={styles.optionalBadge}>required for ID</Text>
              </View>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. +91 98765 43210"
                placeholderTextColor={ph}
                value={phoneInput}
                onChangeText={setPhoneInput}
                keyboardType="phone-pad"
              />

              {/* Email Address */}
              <View style={styles.inputHeaderRow}>
                <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
                <Text style={styles.optionalBadge}>required for ID</Text>
              </View>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. sophia.clark@salonova.com"
                placeholderTextColor={ph}
                value={emailInput}
                onChangeText={setEmailInput}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              {/* APP LOGIN CREDENTIALS SECTION (Option 3: Name + Mobile + Email) */}
              <View style={styles.credentialsSectionCard}>
                <View style={styles.credSectionHeader}>
                  <View style={styles.credIconBadge}>
                    <Feather name="key" size={14} color={theme.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credSectionTitle}>APP LOGIN CREDENTIALS</Text>
                    <Text style={styles.credSectionSubtitle}>Formula: Name + Mobile + Email</Text>
                  </View>
                </View>

                {/* Login ID */}
                <Text style={[styles.inputLabel, { marginTop: 8 }]}>GENERATED LOGIN ID</Text>
                <View style={styles.generatedIdBox}>
                  <Feather name="at-sign" size={15} color={theme.accent} style={{ marginRight: 8 }} />
                  <TextInput
                    style={styles.generatedIdInput}
                    value={customLoginId || effectiveLoginId}
                    onChangeText={setCustomLoginId}
                    placeholder="e.g. sophia_4321_sophi"
                    placeholderTextColor={ph}
                    autoCapitalize="none"
                  />
                  <View style={styles.autoTagBadge}>
                    <Text style={styles.autoTagText}>Auto</Text>
                  </View>
                </View>

                {/* Password Input + Generator */}
                <View style={[styles.inputHeaderRow, { marginTop: 10 }]}>
                  <Text style={styles.inputLabel}>LOGIN PASSWORD</Text>
                  <TouchableOpacity onPress={handleGeneratePassword} style={styles.randomPwBtn}>
                    <Ionicons name="dice-outline" size={13} color={theme.accent} />
                    <Text style={styles.randomPwText}>Generate</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.pwInputRow}>
                  <TextInput
                                     style={[styles.modalInput, { flex: 1, marginBottom: 0, borderWidth: 0, backgroundColor: 'transparent' }]}
                    placeholder="Set temporary password"
                    placeholderTextColor={ph}
                    secureTextEntry={!showPassword}
                    value={passwordInput}
                    onChangeText={setPasswordInput}
                  />
                 <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.pwEyeBtn}>
  <Feather name={showPassword ? 'eye-off' : 'eye'} size={17} color={theme.textMuted} />
</TouchableOpacity>
                </View>
              </View>

              {/* Working Shift Timing */}
              <Text style={styles.inputLabel}>WORKING SHIFT</Text>
              <View style={styles.chipsRow}>
                {SHIFT_OPTIONS.map((shift) => (
                  <TouchableOpacity
                    key={shift}
                    style={[styles.chip, shiftInput === shift && styles.chipActive]}
                    onPress={() => setShiftInput(shift)}
                  >
                    {shiftInput === shift && <GradFill />}
                    <Text style={[styles.chipText, shiftInput === shift && styles.chipTextActive]}>{shift}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Commission Rate */}
              <Text style={styles.inputLabel}>COMMISSION RATE</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. 20%"
                placeholderTextColor={ph}
                value={commissionInput}
                onChangeText={setCommissionInput}
              />
              {/* Income */}
                          <Text style={styles.inputLabel}>MONTHLY SALARY</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. ₹8,400"
                placeholderTextColor={ph}
                value={incomeInput}
                onChangeText={setIncomeInput}
                keyboardType="numeric"
              />

              {/* Modal Action Buttons */}
              <View style={styles.modalButtonRow}>
                <TouchableOpacity style={styles.btnSecondary} onPress={() => setIsAddModalOpen(false)} activeOpacity={0.8}>
                  <Text style={styles.btnSecondaryText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.btnPrimary} onPress={handleAddStaffMember} activeOpacity={0.8}>
                  <GradFill />
                  <Text style={styles.btnPrimaryText}>Add the member</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ============================================================ */}
      {/* MODAL: EDIT EMPLOYEE CREDENTIALS & ACCESS (NO WHATSAPP)       */}
      {/* ============================================================ */}
      <Modal visible={!!editingMember} transparent animationType="slide">
        <KeyboardAvoidingView style={styles.modalBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalCard}>
            {/* Header */}
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalEyebrow}>SECURITY & ACCESS</Text>
                <Text style={styles.modalTitle}>Edit Credentials</Text>
              </View>
              <TouchableOpacity style={styles.modalCloseCircle} onPress={() => setEditingMember(null)}>
                <Ionicons name="close" size={18} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: 520, flexShrink: 1 }}>
              {/* Full Name */}
              <Text style={styles.inputLabel}>FULL NAME</Text>
              <TextInput
                style={styles.modalInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Full Name"
                placeholderTextColor={ph}
              />

              {/* Role Selection (Reception vs Staff) */}
              <Text style={styles.inputLabel}>ROLE</Text>
              <View style={styles.roleSegmentRow}>
                {PRIMARY_ROLES.map((role) => {
                  const isSelected = editRole === role;
                  return (
                    <TouchableOpacity
                      key={role}
                      style={[styles.roleSegmentBtn, isSelected && styles.roleSegmentBtnActive]}
                      onPress={() => setEditRole(role)}
                      activeOpacity={0.8}
                    >
                      {isSelected && <GradFill />}
                      <Feather
                        name={role === 'Reception' ? 'clipboard' : 'user'}
                        size={14}
                        color={isSelected ? onGrad : theme.accent}
                        style={{ marginRight: 6 }}
                      />
                      <Text style={[styles.roleSegmentText, isSelected && styles.roleSegmentTextActive]}>{role}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {editRole === 'Staff' && (
                <View style={styles.specializationBlock}>
                  <Text style={styles.inputLabel}>STAFF SPECIALIZATION</Text>
                  <View style={styles.specGrid}>
                    {Array.from(new Set([...STAFF_SPECIALIZATIONS, ...customSpecs,
                      ...staffList.map((member) => member.specialization ?? ''), editSpecialization])).filter(Boolean).map((spec) => (
                      <TouchableOpacity key={spec} accessibilityRole="button"
                        accessibilityState={{ selected: editSpecialization === spec }}
                        style={[styles.choicePill, editSpecialization === spec && styles.choicePillActive]}
                        onPress={() => setEditSpecialization(spec)}>
                        {editSpecialization === spec && <GradFill />}
                        <Text style={[styles.choicePillText, editSpecialization === spec && styles.choicePillTextActive]}>{spec}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TextInput style={styles.modalInput} value={customEditSpec} onChangeText={setCustomEditSpec}
                    placeholder="Custom specialization" placeholderTextColor={ph} maxLength={60} />
                  <TouchableOpacity accessibilityRole="button" disabled={!customEditSpec.trim()}
                    onPress={() => {
                      const name = customEditSpec.trim();
                      if (!name) return;
                      const match = [...STAFF_SPECIALIZATIONS, ...customSpecs, ...staffList.map((m) => m.specialization ?? '')]
                        .find((spec) => spec.toLowerCase() === name.toLowerCase());
                      if (!match) setCustomSpecs((current) => [...current, name]);
                      setEditSpecialization(match ?? name);
                      setCustomEditSpec('');
                    }}>
                    <Text style={[styles.choicePillText, { opacity: customEditSpec.trim() ? 1 : 0.5, paddingVertical: 10 }]}>+ Add and select specialization</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Phone / Contact */}
              <Text style={styles.inputLabel}>PHONE / CONTACT</Text>
              <TextInput
                style={styles.modalInput}
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="+91 98765 43210"
                placeholderTextColor={ph}
                keyboardType="phone-pad"
              />

              {/* Email Address */}
              <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
              <TextInput
                style={styles.modalInput}
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="name@salonova.com"
                placeholderTextColor={ph}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              {/* Login ID */}
              <Text style={styles.inputLabel}>LOGIN ID</Text>
              <View style={styles.generatedIdBox}>
                <Feather name="at-sign" size={15} color={theme.accent} style={{ marginRight: 8 }} />
                <TextInput
                  style={styles.generatedIdInput}
                  value={editLoginId}
                  onChangeText={setEditLoginId}
                  placeholder="login_id"
                  placeholderTextColor={ph}
                  autoCapitalize="none"
                />
              </View>

              {/* Password & Generator */}
              <View style={[styles.inputHeaderRow, { marginTop: 8 }]}>
                <Text style={styles.inputLabel}>PASSWORD</Text>
                <TouchableOpacity onPress={handleGenerateEditPassword} style={styles.randomPwBtn}>
                  <Ionicons name="dice-outline" size={13} color={theme.accent} />
                  <Text style={styles.randomPwText}>Generate</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.pwInputRow}>
                <TextInput
  style={[styles.modalInput, { flex: 1, marginBottom: 0, borderWidth: 0, backgroundColor: 'transparent' }]}
  placeholder="Password"
  placeholderTextColor={ph}
  secureTextEntry={!editShowPassword}
  value={editPassword}
  onChangeText={setEditPassword}
/>
                <TouchableOpacity onPress={() => setEditShowPassword(!editShowPassword)} style={styles.pwEyeBtn}>
                  <Feather name={editShowPassword ? 'eye-off' : 'eye'} size={17} color={theme.textMuted} />
                </TouchableOpacity>
              </View>

              {/* Working Shift Timing */}
              <Text style={styles.inputLabel}>WORKING SHIFT</Text>
              <View style={styles.chipsRow}>
                {(editShift && !SHIFT_OPTIONS.includes(editShift) ? [...SHIFT_OPTIONS, editShift] : SHIFT_OPTIONS).map((shift) => (
                  <TouchableOpacity
                    key={shift}
                    style={[styles.chip, editShift === shift && styles.chipActive]}
                    onPress={() => setEditShift(shift)}
                  >
                    {editShift === shift && <GradFill />}
                    <Text style={[styles.chipText, editShift === shift && styles.chipTextActive]}>{shift}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Commission Rate */}
              <Text style={styles.inputLabel}>COMMISSION RATE</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. 20%"
                placeholderTextColor={ph}
                value={editCommission}
                onChangeText={setEditCommission}
              />
              {/* Income */}
                           <Text style={styles.inputLabel}>MONTHLY SALARY</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. ₹8,400 per month"
                placeholderTextColor={ph}
                value={editIncome}
                onChangeText={setEditIncome}
                keyboardType="numeric"
              />

              {/* Account Status Toggle Switch */}
              <View style={styles.accountStatusRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.accountStatusTitle}>Account Access</Text>
                  <Text style={styles.accountStatusSubtitle}>
                    {editIsActive ? 'Employee can log in and view workspace' : 'Login disabled for this employee'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.statusToggleBtn, editIsActive && styles.statusToggleBtnActive]}
                  onPress={() => setEditIsActive(!editIsActive)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.statusToggleCircle, editIsActive && styles.statusToggleCircleActive]} />
                </TouchableOpacity>
              </View>

              {/* Modal Action Buttons (Cancel / Save) */}
              <View style={styles.modalButtonRow}>
                <TouchableOpacity style={styles.btnSecondary} onPress={() => setEditingMember(null)} activeOpacity={0.8}>
                  <Text style={styles.btnSecondaryText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.btnPrimary} onPress={handleSaveEditCredentials} activeOpacity={0.8}>
  <GradFill />
  <Text style={styles.btnPrimaryText}>Save Changes</Text>
</TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ============================================================ */}
      {/* MODAL: STAFF LOGIN CREDENTIALS CREATED & WHATSAPP SHARE       */}
      {/* ============================================================ */}
      <Modal visible={!!createdCredentials} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.credCard}>
            <View style={styles.credSuccessBadge}>
              <Ionicons name="checkmark-circle" size={44} color="#25D366" />
            </View>

            <Text style={styles.credTitle}>Staff Login Ready!</Text>
            <Text style={styles.credSubtitle}>
              Credentials created for {createdCredentials?.name}. You can share them directly via WhatsApp.
            </Text>

            <View style={styles.credBox}>
              <View style={styles.credRow}>
                <Text style={styles.credLabel}>NAME</Text>
                <Text style={styles.credValue}>{createdCredentials?.name}</Text>
              </View>
              <View style={styles.credDivider} />
              <View style={styles.credRow}>
                <Text style={styles.credLabel}>ROLE</Text>
                <Text style={styles.credValue}>{createdCredentials?.role}</Text>
              </View>
              <View style={styles.credDivider} />
              <View style={styles.credRow}>
                <Text style={styles.credLabel}>LOGIN ID</Text>
                <Text style={[styles.credValue, { color: theme.accent, fontWeight: '800' }]}>
                  {createdCredentials?.loginId}
                </Text>
              </View>
              <View style={styles.credDivider} />
              <View style={styles.credRow}>
                <Text style={styles.credLabel}>PASSWORD</Text>
                <Text style={[styles.credValue, { fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' }]}>
                  {createdCredentials?.password}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.whatsAppBtn}
              activeOpacity={0.85}
              onPress={() => createdCredentials && handleShareOnWhatsApp(createdCredentials)}
            >
              <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
              <Text style={styles.whatsAppBtnText}>Share via WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.doneBtn} onPress={() => setCreatedCredentials(null)} activeOpacity={0.8}>
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const makeStyles = (theme: AppTheme) => {
  const rose = theme.mode === 'color' ? brand.rose : theme.textMuted;
  const border = theme.mode === 'color' ? brand.purple : theme.outline;
  const onGrad = theme.mode === 'dark' ? '#000000' : '#FFFFFF';
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xxl,
    },

    /* Header (same pattern as My Earnings) */



    /* Segmented control */
    segmentedContainer: { marginVertical: spacing.md },

    /* Utilization card */
    utilizationCard: {
      borderRadius: 26,
      padding: spacing.lg,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
      boxShadow: '0px 8px 16px rgba(107, 74, 58, 0.3)',
    },
    utilizationLeft: { flex: 1 },
    utilLabel: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2, color: theme.mode === 'light' ? theme.textMuted : 'rgba(255,255,255,0.8)', marginBottom: 4 },
    utilNumber: { fontFamily: fonts.heading, fontSize: 36, color: theme.mode === 'light' ? theme.text : '#FFFFFF' },
    utilSubtext: { fontSize: 12, color: theme.mode === 'light' ? theme.textMuted : 'rgba(255,255,255,0.8)' },
    ringOuter: { width: 68, height: 68, borderRadius: 34, borderWidth: 5, borderColor: theme.mode === 'light' ? theme.divider : 'rgba(255,255,255,0.4)', justifyContent: 'center', alignItems: 'center' },
    ringInner: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: 'rgba(255,255,255,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    ringText: { fontFamily: fonts.heading, fontSize: 14, color: theme.mode === 'light' ? theme.text : '#FFFFFF' },

    /* Directory header and rows */
    directoryHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginBottom: spacing.md,
    },
    subCaption: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2, color: theme.text, marginBottom: 2 },
    subTitle: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 36, color: rose },
    addBtnWrap: {
      borderRadius: radius.pill,
      overflow: 'hidden',
      shadowColor: '#2B0A3B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 4,
    },
    addBtnGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: radius.pill,
    },
    addBtnText: { fontSize: 13, fontWeight: '700', color: onGrad, letterSpacing: 0.2 },
    staffRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.card,
      paddingVertical: 16,
      paddingHorizontal: 16,
      borderRadius: 18,
      marginBottom: 10,
      boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.2)',
    },
    rowStripe: { width: 4, height: 24, borderRadius: 2, marginRight: 14 },
    rowAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, backgroundColor: theme.mode === 'color' ? brand.rose : theme.text },
    staffName: { flex: 1, fontFamily: fonts.heading, fontSize: 18, color: theme.text },
    bookingsBox: { alignItems: 'center', marginRight: 12 },
    bookingsCount: { fontFamily: fonts.sansBold, fontSize: 15, color: theme.text },
    bookingsLabel: { fontFamily: fonts.sans, fontSize: 10, color: rose },

    /* Credentials tab */
    staffAvatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: theme.accentSoft,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.md,
    },
    staffInitials: { fontSize: 13, fontWeight: '700', color: theme.accent },

    /* Schedule tab */
    scheduleCard: {
      backgroundColor: theme.card,
      borderWidth: 0,
      borderRadius: radius.card,
      padding: spacing.lg,
      borderColor: theme.divider,
    },
    scheduleTitle: { fontFamily: fonts.heading, fontSize: 34, lineHeight: 40, color: theme.mode === 'color' ? brand.purple : theme.text, marginBottom: 10 },
    person: { paddingVertical: 12 },
    personDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.mode === 'color' ? brand.white : theme.divider },
    personHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    personAvatar: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
    personAvatarBig: { width: 42, height: 42, borderRadius: 21 },
    personInitials: { fontFamily: fonts.sansBold, fontSize: 11 },
    personName: { flex: 1, fontFamily: fonts.heading, fontSize: 15, color: theme.text },
    personNameBig: { fontSize: 20 },
    chevBtn: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.mode === 'color' ? brand.purple : theme.mode === 'dark' ? '#FFFFFF' : '#111111' },
    dayList: { marginTop: 12, gap: 4 },
    dayRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, paddingHorizontal: 14, borderRadius: 14 },
    dayName: { width: 40, fontFamily: fonts.sansBold, fontSize: 11 },
    dayHours: { flex: 1, fontFamily: fonts.sans, fontSize: 11 },
    dayClients: { fontFamily: fonts.sans, fontSize: 11 },
    scheduleHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    weekArrowRow: { flexDirection: 'row' },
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
    expandableHeader: { flexDirection: 'row', alignItems: 'center' },
    staffSmallAvatar: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.accentSoft,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.sm,
    },
    staffSmallInitials: { fontSize: 11, fontWeight: '700', color: theme.accent },
    expandableName: { flex: 1, fontSize: 14, fontWeight: '700', color: theme.text },
    shiftsContainer: {
      backgroundColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.06)' : colors.lavender,
      borderRadius: radius.card,
      padding: spacing.md,
      marginTop: spacing.md,
    },
    shiftRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
    shiftDay: { width: 38, fontSize: 12, fontWeight: '700', color: theme.accent },
    shiftHours: { flex: 1, fontSize: 12, color: theme.text },
    shiftClients: { fontSize: 11, color: theme.textMuted },

    /* Modals */
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalCard: { backgroundColor: theme.bg, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: Platform.OS === 'ios' ? 36 : spacing.xl, maxHeight: '90%' },
    modalHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing.md,
    },
    modalEyebrow: { ...typography.captionTracked, fontSize: 10, color: theme.text, marginBottom: 2 },
modalTitle: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 36, color: theme.mode === 'color' ? brand.rose : theme.text },
modalCloseCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme.card, justifyContent: 'center', alignItems: 'center' },
inputLabel: { ...typography.captionTracked, fontSize: 10, color: theme.text, marginBottom: 6 },
    inputHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    optionalBadge: { fontSize: 10, fontStyle: 'italic', color: rose },
modalInput: { backgroundColor: theme.card, borderRadius: 14, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 12, color: theme.text, marginBottom: spacing.md, borderWidth: 1, borderColor: border },
    roleSegmentRow: { flexDirection: 'row', gap: 10, marginBottom: spacing.md },
    roleSegmentBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: radius.pill, backgroundColor: theme.card, borderWidth: 1, borderColor: border, overflow: 'hidden' },
roleSegmentBtnActive: { borderColor: 'transparent' },
roleSegmentText: { fontSize: 13, fontWeight: '700', color: theme.text },
roleSegmentTextActive: { color: onGrad },

    specializationBlock: { marginBottom: spacing.xs },
    specGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, marginVertical: 8 },
    choicePill: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: theme.card, marginRight: spacing.xs, borderWidth: 1, borderColor: border, overflow: 'hidden' },
choicePillActive: { borderColor: 'transparent' },
choicePillText: { fontSize: 12, color: rose, fontWeight: '600' },
choicePillTextActive: { color: onGrad },
    chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: spacing.md },
    chip: { backgroundColor: theme.card, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: border, overflow: 'hidden' },
chipActive: { borderColor: 'transparent' },
chipText: { fontSize: 11, color: rose, fontWeight: '600' },
chipTextActive: { color: onGrad },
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
  backgroundColor: theme.mode === 'color' ? '#FDF3E7' : theme.bg,
  borderWidth: 1,
  borderColor: border,
  alignItems: 'center',
},
btnSecondaryText: { fontSize: 14, fontWeight: '700', color: theme.mode === 'color' ? brand.purple : theme.text },
btnPrimary: { flex: 1, paddingVertical: 14, borderRadius: radius.pill, backgroundColor: 'transparent', alignItems: 'center', overflow: 'hidden' },
btnPrimaryText: { fontSize: 14, fontWeight: '700', color: onGrad },

    /* Credentials section inside the modal */
    credentialsSectionCard: { backgroundColor: theme.card, borderRadius: 22, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: border },
    credSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
    credIconBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    credAvatar: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
credInitials: { fontFamily: fonts.sansBold, fontSize: 18 },
    credSectionTitle: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8, color: theme.text },
credSectionSubtitle: { fontSize: 11, color: rose },
generatedIdBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.bg, borderRadius: 14, borderWidth: 1, borderColor: border, paddingHorizontal: spacing.md, height: 44, marginBottom: spacing.xs },
    generatedIdInput: { flex: 1, fontSize: 13, fontWeight: '600', color: theme.text },
    autoTagBadge: {
      backgroundColor: theme.accent,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    autoTagText: { fontSize: 9, fontWeight: '700', color: onGrad, textTransform: 'uppercase' },
    randomPwBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    randomPwText: { fontSize: 11, fontWeight: '700', color: theme.accent },
   pwInputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.bg, borderRadius: 14, borderWidth: 1, borderColor: border, paddingHorizontal: spacing.md, height: 44 },
    pwEyeBtn: { padding: 4, marginLeft: 6 },

    /* Credentials success popup */
    credCard: {
      backgroundColor: theme.surface,
      borderRadius: 24,
      padding: spacing.xl,
      width: '100%',
      maxWidth: 340,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.divider,
    },
    credSuccessBadge: { marginBottom: spacing.sm },
    credTitle: { fontSize: 20, fontFamily: fonts.heading, color: theme.text, textAlign: 'center', marginBottom: 4 },
    credSubtitle: { fontSize: 12, color: theme.textMuted, textAlign: 'center', marginBottom: spacing.lg, lineHeight: 16 },
    credBox: {
      width: '100%',
      backgroundColor: theme.bg,
      borderRadius: radius.card,
      padding: spacing.md,
      marginBottom: spacing.lg,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    credRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
    credLabel: { fontSize: 10, fontWeight: '700', color: theme.textMuted, letterSpacing: 0.5 },
    credValue: { fontSize: 13, fontWeight: '700', color: theme.text },
    credDivider: { height: 1, backgroundColor: theme.divider, marginVertical: 2 },
    whatsAppBtn: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: '#25D366',
      paddingVertical: 13,
      borderRadius: radius.pill,
      marginBottom: spacing.sm,
    },
    whatsAppBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
    doneBtn: {
      width: '100%',
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.pill,
      backgroundColor: theme.accentSoft,
    },
    doneBtnText: { fontSize: 14, fontWeight: '700', color: theme.accent },

    /* Credentials tab cards */
    credFilterRow: { flexDirection: 'row', flexWrap: 'nowrap', gap: 6, marginBottom: spacing.md },
    credFilterPill: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: theme.card, borderWidth: 1, borderColor: border, overflow: 'hidden', flexShrink: 1 },
credFilterPillActive: {
  borderWidth: 0,
  paddingHorizontal: 11,
  paddingVertical: 8,
  backgroundColor: theme.mode === 'dark' ? '#FFFFFF' : 'transparent',
},
credFilterPillText: { fontSize: 10.5, fontWeight: '600', color: rose },
credFilterPillTextActive: { color: onGrad, fontWeight: '700' },
credMemberCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginBottom: 14, borderRadius: 24, backgroundColor: theme.surface, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)' },
credMemberCardDisabled: { opacity: 0.6 },
    credMemberAvatarWrapper: { position: 'relative', marginRight: spacing.md },
    statusDot: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 10,
      height: 10,
      borderRadius: 5,
      borderWidth: 1.5,
      borderColor: theme.surface,
    },
    credMemberInfo: { flex: 1 ,gap:2},
    credNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    credActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    credMemberName: { flexShrink: 1, fontFamily: fonts.heading, fontSize: 18, color: theme.text },
    statusBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
statusBadgeText: { fontFamily: fonts.sansBold, fontSize: 8, letterSpacing: 1 },
credMemberRole: { fontFamily: fonts.sans, fontSize: 12, color: rose },
    credDetailBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.bg,
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 4,
      alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: theme.divider,
    },
    credBarItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    credBarLoginId: { fontSize: 10.5, fontWeight: '700', color: theme.accent },
    credBarDivider: { width: 1, height: 10, backgroundColor: theme.divider, marginHorizontal: 8 },
    credBarPassword: { fontSize: 10.5, fontWeight: '600', color: theme.textMuted, letterSpacing: 1 },
    credEditBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.accentSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: spacing.sm,
    },

    /* Account status toggle in the edit modal */
    accountStatusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.accentSoft,
      padding: spacing.md,
      borderRadius: radius.card,
      marginTop: spacing.md,
      marginBottom: spacing.xs,
    },
    accountStatusTitle: { fontSize: 13, fontWeight: '700', color: theme.text, marginBottom: 2 },
    accountStatusSubtitle: { fontSize: 11, color: theme.textMuted },
    statusToggleBtn: {
      width: 44,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.divider,
      padding: 2,
      justifyContent: 'center',
    },


    statusToggleBtnActive: { backgroundColor: '#3E8E6B' },
    statusToggleCircle: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.white },
    statusToggleCircleActive: { alignSelf: 'flex-end' },
  });
};
