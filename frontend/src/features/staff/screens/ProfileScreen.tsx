import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  Modal,
  TextInput,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
import { useAuthStore } from '@/shared/store/authStore';
import {
  brand,
  gradients,
  fonts,
  spacing,
  radius,
  themes,
  useTheme,
  useThemeMode,
  type AppTheme,
  type ThemeMode,
} from '@/shared/theme';
import { GradientText } from '@/shared/components/GradientText';
import { WorkspaceHeader } from '@/shared/components/WorkspaceHeader';
import { PressableScale } from '@/shared/components/PressableScale';
import { FadeInView } from '@/shared/components/FadeInView';
import { staffSummary } from '../mock';

const OPTIONS: { mode: ThemeMode; label: string; hint: string }[] = [
  { mode: 'color', label: 'Color theme', hint: 'Purple and rose, the Salonova look' },
  { mode: 'dark', label: 'Dark theme', hint: 'Easy on the eyes at night' },
  { mode: 'light', label: 'Light theme', hint: 'Clean white background' },
];

const LOGOUT_GRADIENT = ['#C27D88', '#6b4a3a', '#B56B78'] as const;

export function ProfileScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const canGoBack = navigation.canGoBack();

  const isOwnerDefault = route.params?.caption?.includes('OWNER') || (route.params?.name ?? '').includes('Isabella');

  // Profile Details State
  const [profileName, setProfileName] = useState<string>(
    route.params?.name ?? (isOwnerDefault ? 'Isabella Rossi' : staffSummary.staffName)
  );
  const [profileEmail, setProfileEmail] = useState<string>(
    route.params?.email ?? (isOwnerDefault ? 'isabella.rossi@salonova.com' : 'maya.ellis@salonova.com')
  );
  const [profileOrg, setProfileOrg] = useState<string>(
    route.params?.organisation ?? 'Salonova Luxury Studio'
  );

  const subtitle = route.params?.subtitle ?? (isOwnerDefault ? 'Salon Owner & Director · ID OWN-0001' : `Employee ID ${staffSummary.employeeId}`);
  const caption = route.params?.caption ?? (isOwnerDefault ? 'OWNER WORKSPACE' : 'STAFF WORKSPACE');

  // Dynamic Initials Monogram
  const computedInitials = useMemo(() => {
    const parts = profileName.trim().split(' ').filter(Boolean);
    if (parts.length > 1) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return profileName.slice(0, 2).toUpperCase() || (isOwnerDefault ? 'IR' : 'ME');
  }, [profileName, isOwnerDefault]);

  // Theme Dropdown Toggle State
  const [isThemeExpanded, setIsThemeExpanded] = useState(true);

  // Edit Profile Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState(profileName);
  const [editEmail, setEditEmail] = useState(profileEmail);
  const [editOrg, setEditOrg] = useState(profileOrg);

  // Update Password Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  // Logout Confirmation Modal State
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const { mode, setMode } = useThemeMode();
  const insets = useSafeAreaInsets();

  const currentThemeLabel = useMemo(() => {
    const found = OPTIONS.find((o) => o.mode === mode);
    return found ? found.label : 'Color theme';
  }, [mode]);

  const handleOpenEdit = () => {
    setEditName(profileName);
    setEditEmail(profileEmail);
    setEditOrg(profileOrg);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editName.trim()) {
      Alert.alert('Required', 'Please enter your name.');
      return;
    }
    if (!editEmail.trim() || !editEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    setProfileName(editName.trim());
    setProfileEmail(editEmail.trim());
    setProfileOrg(editOrg.trim() || 'Salonova Luxury Studio');
    setIsEditModalOpen(false);
    Alert.alert('Profile Updated', 'Your profile details have been saved successfully.');
  };

  const handleSavePassword = () => {
    if (!currentPw) {
      Alert.alert('Required', 'Please enter your current password.');
      return;
    }
    if (newPw.length < 6) {
      Alert.alert('Weak Password', 'New password must be at least 6 characters.');
      return;
    }
    if (newPw !== confirmPw) {
      Alert.alert('Mismatch', 'New password and confirm password do not match.');
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setIsPasswordModalOpen(false);
    Alert.alert('Password Updated', 'Your password has been changed successfully.');
  };

  const performLogout = async () => {
    try {
      await useAuthStore.getState().logout?.();
    } catch (e) {
      console.warn('Auth store logout error:', e);
    }

    // Traverse to the top-most (Root) navigator
    let rootNav: any = navigation;
    while (rootNav.getParent && rootNav.getParent()) {
      rootNav = rootNav.getParent();
    }

    // Reset to Login screen on root navigator
    try {
      rootNav.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login', params: { role: 'owner' } }],
        })
      );
    } catch {
      try {
        if (rootNav.reset) {
          rootNav.reset({
            index: 0,
            routes: [{ name: 'Login', params: { role: 'owner' } }],
          });
        } else {
          rootNav.navigate('Login', { role: 'owner' });
        }
      } catch {
        try {
          navigation.navigate('Login', { role: 'owner' });
        } catch {
          try {
            navigation.navigate('Welcome');
          } catch (_) {}
        }
      }
    }
  };

  const handleLogout = () => {
    setIsLogoutModalOpen(true);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle={t.statusBar} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.sm }]}
      >
        {/* Top Header & Identity */}
        <FadeInView>
          <View style={styles.headerRow}>
            {canGoBack && (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={() => navigation.goBack()}
                style={[styles.backBtn, { backgroundColor: t.surface, borderColor: t.divider }]}
              >
                <Ionicons name="arrow-back" size={20} color={t.text} />
              </PressableScale>
            )}
            <View style={{ flex: 1 }}>
              <WorkspaceHeader caption={caption} />
            </View>
          </View>

          <View style={styles.profileRow}>
            <View style={styles.profileInfo}>
              <Text style={styles.eyebrow}>YOUR PROFILE</Text>
              <GradientText colors={t.headingGradient} style={styles.title}>
                {profileName}
              </GradientText>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            <LinearGradient
              colors={t.mode === 'dark' ? t.buttonGradient : LOGOUT_GRADIENT}
              locations={[0.2, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{computedInitials}</Text>
            </LinearGradient>
          </View>
        </FadeInView>

        {/* Section Header with Edit Profile Button */}
        <FadeInView delay={50} style={styles.block}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.eyebrow}>ACCOUNT DETAILS</Text>
            <TouchableOpacity
              onPress={handleOpenEdit}
              activeOpacity={0.8}
              style={styles.editBtn}
            >
              <Feather name="edit-2" size={12} color={t.accent} />
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>

          {/* Card 1: NAME */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleOpenEdit}
            style={styles.cardItem}
          >
            <View style={styles.cardIconCircle}>
              <Feather name="user" size={18} color={t.accent} />
            </View>
            <View style={styles.cardTextCol}>
              <Text style={styles.cardLabel}>NAME</Text>
              <Text style={styles.cardValue}>{profileName}</Text>
            </View>
          </TouchableOpacity>

          {/* Card 2: USERNAME / EMAIL */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleOpenEdit}
            style={styles.cardItem}
          >
            <View style={styles.cardIconCircle}>
              <Feather name="at-sign" size={18} color={t.accent} />
            </View>
            <View style={styles.cardTextCol}>
              <Text style={styles.cardLabel}>USERNAME</Text>
              <Text style={styles.cardValue}>{profileEmail}</Text>
            </View>
          </TouchableOpacity>

          {/* Card 3: ORGANISATION */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleOpenEdit}
            style={styles.cardItem}
          >
            <View style={styles.cardIconCircle}>
              <Feather name="briefcase" size={18} color={t.accent} />
            </View>
            <View style={styles.cardTextCol}>
              <Text style={styles.cardLabel}>ORGANISATION</Text>
              <Text style={styles.cardValue}>{profileOrg}</Text>
            </View>
          </TouchableOpacity>

          {/* Card 4: PASSWORD */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setIsPasswordModalOpen(true)}
            style={styles.cardItem}
          >
            <View style={styles.cardIconCircle}>
              <Feather name="lock" size={18} color={t.accent} />
            </View>
            <View style={styles.cardTextCol}>
              <Text style={styles.cardLabel}>PASSWORD</Text>
              <Text style={styles.cardValue}>Update password</Text>
            </View>
            <Feather name="chevron-right" size={18} color={t.textMuted} />
          </TouchableOpacity>

          {/* Card 5: THEME (with Dropdown Chevron) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setIsThemeExpanded(!isThemeExpanded)}
            style={[styles.cardItem, isThemeExpanded && styles.cardItemExpanded]}
          >
            <View style={styles.cardIconCircle}>
              <Feather name="droplet" size={18} color={t.accent} />
            </View>
            <View style={styles.cardTextCol}>
              <Text style={styles.cardLabel}>THEME</Text>
              <Text style={styles.cardValue}>{currentThemeLabel}</Text>
            </View>
            <Feather
              name={isThemeExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={t.text}
            />
          </TouchableOpacity>

          {/* Theme Options Accordion (3 Options) */}
          {isThemeExpanded && (
            <View style={styles.themeOptionsContainer}>
              {OPTIONS.map((o) => {
                const selected = o.mode === mode;
                const preview = themes[o.mode];
                return (
                  <PressableScale
                    key={o.mode}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={o.label}
                    onPress={() => setMode(o.mode)}
                    style={[styles.option, selected && styles.optionSelected]}
                  >
                    <View style={[styles.swatch, { backgroundColor: preview.bg, borderColor: preview.divider }]}>
                      <View style={[styles.swatchBar, { backgroundColor: preview.surface }]} />
                      <View style={[styles.swatchDot, { backgroundColor: preview.accent }]} />
                    </View>

                    <View style={styles.optionText}>
                      <Text style={styles.optionLabel}>{o.label}</Text>
                      <Text style={styles.optionHint}>{o.hint}</Text>
                    </View>

                    {selected ? (
                      <View style={styles.checkOn}>
                        <Feather name="check" size={15} color={t.bg} />
                      </View>
                    ) : (
                      <View style={styles.checkOff} />
                    )}
                  </PressableScale>
                );
              })}
            </View>
          )}

          {/* Logout Button (Matches uploaded image with full luxury gradient) */}
          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.88}
            style={styles.logoutBtnOuter}
          >
            <LinearGradient
              colors={t.mode === 'color' ? LOGOUT_GRADIENT : t.buttonGradient}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.logoutGradient}
            >
              <Text style={styles.logoutBtnText}>Logout</Text>
            </LinearGradient>
          </TouchableOpacity>
        </FadeInView>
      </ScrollView>

      {/* ============================================================ */}
      {/* MODAL 1: EDIT PROFILE DETAILS                                */}
      {/* ============================================================ */}
      <Modal visible={isEditModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalEyebrow}>UPDATE DETAILS</Text>
                <Text style={styles.modalTitle}>Edit Profile</Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsEditModalOpen(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color={t.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {/* Full Name */}
              <Text style={styles.inputLabel}>FULL NAME</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Isabella Rossi"
                placeholderTextColor={t.textMuted}
                value={editName}
                onChangeText={setEditName}
              />

              {/* Email / Username */}
              <Text style={styles.inputLabel}>EMAIL / USERNAME</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. isabella.rossi@salonova.com"
                placeholderTextColor={t.textMuted}
                value={editEmail}
                onChangeText={setEditEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              {/* Organisation */}
              <Text style={styles.inputLabel}>ORGANISATION</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Salonova Luxury Studio"
                placeholderTextColor={t.textMuted}
                value={editOrg}
                onChangeText={setEditOrg}
              />
            </ScrollView>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.btnSecondary}
                onPress={() => setIsEditModalOpen(false)}
              >
                <Text style={styles.btnSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={handleSaveEdit}
              >
                <Text style={styles.btnPrimaryText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ============================================================ */}
      {/* MODAL 2: UPDATE PASSWORD                                     */}
      {/* ============================================================ */}
      <Modal visible={isPasswordModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalEyebrow}>SECURITY CREDENTIALS</Text>
                <Text style={styles.modalTitle}>Update Password</Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsPasswordModalOpen(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color={t.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {/* Current Password */}
              <Text style={styles.inputLabel}>CURRENT PASSWORD</Text>
              <View style={styles.pwInputRow}>
                <TextInput
                  style={[styles.modalInput, { flex: 1, marginBottom: 0 }]}
                  placeholder="Enter current password"
                  placeholderTextColor={t.textMuted}
                  secureTextEntry={!showCurrentPw}
                  value={currentPw}
                  onChangeText={setCurrentPw}
                />
                <TouchableOpacity
                  onPress={() => setShowCurrentPw(!showCurrentPw)}
                  style={styles.pwEyeBtn}
                >
                  <Feather name={showCurrentPw ? 'eye-off' : 'eye'} size={18} color={t.textMuted} />
                </TouchableOpacity>
              </View>

              {/* New Password */}
              <Text style={[styles.inputLabel, { marginTop: spacing.md }]}>NEW PASSWORD</Text>
              <View style={styles.pwInputRow}>
                <TextInput
                  style={[styles.modalInput, { flex: 1, marginBottom: 0 }]}
                  placeholder="At least 6 characters"
                  placeholderTextColor={t.textMuted}
                  secureTextEntry={!showNewPw}
                  value={newPw}
                  onChangeText={setNewPw}
                />
                <TouchableOpacity
                  onPress={() => setShowNewPw(!showNewPw)}
                  style={styles.pwEyeBtn}
                >
                  <Feather name={showNewPw ? 'eye-off' : 'eye'} size={18} color={t.textMuted} />
                </TouchableOpacity>
              </View>

              {/* Confirm New Password */}
              <Text style={[styles.inputLabel, { marginTop: spacing.md }]}>CONFIRM NEW PASSWORD</Text>
              <View style={styles.pwInputRow}>
                <TextInput
                  style={[styles.modalInput, { flex: 1, marginBottom: 0 }]}
                  placeholder="Re-enter new password"
                  placeholderTextColor={t.textMuted}
                  secureTextEntry={!showConfirmPw}
                  value={confirmPw}
                  onChangeText={setConfirmPw}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPw(!showConfirmPw)}
                  style={styles.pwEyeBtn}
                >
                  <Feather name={showConfirmPw ? 'eye-off' : 'eye'} size={18} color={t.textMuted} />
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.btnSecondary}
                onPress={() => setIsPasswordModalOpen(false)}
              >
                <Text style={styles.btnSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={handleSavePassword}
              >
                <Text style={styles.btnPrimaryText}>Update Password</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ============================================================ */}
      {/* MODAL 3: LOGOUT CONFIRMATION                                  */}
      {/* ============================================================ */}
      <Modal visible={isLogoutModalOpen} transparent animationType="fade">
        <View style={styles.logoutModalBackdrop}>
          <View style={styles.logoutModalCard}>
            <View style={styles.logoutIconBadge}>
              <Feather name="log-out" size={24} color="#C0444F" />
            </View>

            <Text style={styles.logoutModalTitle}>Log Out</Text>
            <Text style={styles.logoutModalSubtitle}>
              Are you sure you want to log out from Salonova? You will need to sign in again to access the owner workspace.
            </Text>

            <View style={styles.logoutModalBtnRow}>
              <TouchableOpacity
                style={styles.logoutCancelBtn}
                activeOpacity={0.8}
                onPress={() => setIsLogoutModalOpen(false)}
              >
                <Text style={styles.logoutCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.logoutConfirmBtn}
                activeOpacity={0.85}
                onPress={async () => {
                  setIsLogoutModalOpen(false);
                  await performLogout();
                }}
              >
                <Text style={styles.logoutConfirmBtnText}>Log Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    scroll: { paddingHorizontal: spacing.md, paddingBottom: 150 },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: spacing.xs,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
    },
    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.xs,
    },
    profileInfo: {
      flex: 1,
      marginRight: spacing.md,
    },
    avatar: {
      width: 54,
      height: 54,
      borderRadius: 27,
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0px 8px 16px rgba(43, 10, 59, 0.35)',
    },
    avatarText: {
      fontFamily: fonts.sansBold,
      fontSize: 17,
      color: brand.white,
    },
    block: { marginTop: spacing.md },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    eyebrow: {
      fontFamily: fonts.sans,
      fontSize: 11,
      letterSpacing: 2,
      color: t.textMuted,
    },
    title: { fontFamily: fonts.heading, fontSize: 36, lineHeight: 44 },
    subtitle: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted, marginTop: 2 },
    editBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: radius.pill,
      backgroundColor: t.accentSoft,
    },
    editBtnText: {
      fontFamily: fonts.sansBold,
      fontSize: 11.5,
      color: t.accent,
    },
    /* Floating Cards matching uploaded image */
    cardItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: t.surface,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: t.mode === 'dark' ? t.divider : 'transparent',
      boxShadow: '0px 4px 14px rgba(43, 10, 59, 0.05)',
      elevation: 2,
    },
    cardItemExpanded: {
      marginBottom: 6,
    },
    cardIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: t.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : '#F2E8F5',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
    },
    cardTextCol: {
      flex: 1,
    },
    cardLabel: {
      fontFamily: fonts.sansBold,
      fontSize: 9.5,
      letterSpacing: 1.5,
      color: t.textMuted,
      marginBottom: 3,
    },
    cardValue: {
      fontFamily: fonts.sansBold,
      fontSize: 14.5,
      color: t.text,
    },
    themeOptionsContainer: {
      marginBottom: 14,
      marginTop: 2,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      padding: 14,
      marginTop: 10,
      borderRadius: 20,
      borderWidth: 2,
      borderColor: 'transparent',
      backgroundColor: t.surface,
      boxShadow: '0px 6px 16px rgba(104, 51, 124, 0.10)',
    },
    optionSelected: { borderColor: t.accent },
    swatch: {
      width: 58,
      height: 58,
      borderRadius: 16,
      borderWidth: 1,
      padding: 8,
      justifyContent: 'space-between',
    },
    swatchBar: { width: 32, height: 14, borderRadius: 6 },
    swatchDot: { width: 14, height: 14, borderRadius: 7 },
    optionText: { flex: 1 },
    optionLabel: { fontFamily: fonts.sansBold, fontSize: 16, color: t.text },
    optionHint: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted, marginTop: 2 },
    checkOn: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.accent,
    },
    checkOff: {
      width: 26,
      height: 26,
      borderRadius: 13,
      borderWidth: 2,
      borderColor: t.divider,
    },
    /* Logout button styled exactly like image with luxury horizontal gradient */
    logoutBtnOuter: {
      marginTop: spacing.md,
      borderRadius: 20,
      overflow: 'hidden',
      boxShadow: '0px 6px 16px rgba(43, 10, 59, 0.28)',
      elevation: 4,
    },
    logoutGradient: {
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    logoutBtnText: {
      fontFamily: fonts.sansBold,
      fontSize: 15,
      color:t.buttonText,
      letterSpacing: 0.3,
    },
    /* Modal styles */
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalCard: {
      backgroundColor: t.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: Platform.OS === 'ios' ? 36 : spacing.lg,
      borderTopWidth: 1,
      borderColor: t.divider,
    },
    modalHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing.md,
    },
    modalEyebrow: {
      fontFamily: fonts.sans,
      fontSize: 10,
      letterSpacing: 1.5,
      color: t.textMuted,
    },
    modalTitle: {
      fontFamily: fonts.heading,
      fontSize: 22,
      color: t.text,
      marginTop: 2,
    },
    modalCloseBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: t.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    inputLabel: {
      fontFamily: fonts.sans,
      fontSize: 10.5,
      letterSpacing: 1.2,
      color: t.textMuted,
      marginBottom: 6,
    },
    modalInput: {
      backgroundColor: t.bg,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: Platform.OS === 'ios' ? 12 : 9,
      fontSize: 14,
      color: t.text,
      borderWidth: 1,
      borderColor: t.divider,
      marginBottom: spacing.md,
    },
    pwInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      position: 'relative',
    },
    pwEyeBtn: {
      position: 'absolute',
      right: 12,
      top: 12,
      padding: 4,
    },
    modalBtnRow: {
      flexDirection: 'row',
      gap: 12,
      marginTop: spacing.sm,
    },
    btnSecondary: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: radius.pill,
      backgroundColor: t.surface,
      borderWidth: 1.5,
      borderColor: t.divider,
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnSecondaryText: {
      fontFamily: fonts.sansBold,
      fontSize: 14,
      color: t.textMuted,
    },
    btnPrimary: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: radius.pill,
      backgroundColor: t.mode === 'color' ? t.accent : t.buttonGradient[0],
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnPrimaryText: {
      fontFamily: fonts.sansBold,
      fontSize: 14,
      color: t.mode === 'color' ? brand.white : t.buttonText,
    },
    /* Logout Confirmation Modal Styles */
    logoutModalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.55)',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    logoutModalCard: {
      width: '100%',
      maxWidth: 340,
      backgroundColor: t.surface,
      borderRadius: 24,
      padding: spacing.xl,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: t.divider,
    },
    logoutIconBadge: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: 'rgba(192, 68, 79, 0.12)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    logoutModalTitle: {
      fontFamily: fonts.heading,
      fontSize: 22,
      color: t.text,
      marginBottom: 6,
      textAlign: 'center',
    },
    logoutModalSubtitle: {
      fontFamily: fonts.sans,
      fontSize: 13,
      lineHeight: 18,
      color: t.textMuted,
      textAlign: 'center',
      marginBottom: spacing.lg,
    },
    logoutModalBtnRow: {
      flexDirection: 'row',
      width: '100%',
      gap: 12,
    },
    logoutCancelBtn: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: radius.pill,
      backgroundColor: t.bg,
      borderWidth: 1,
      borderColor: t.divider,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoutCancelBtnText: {
      fontFamily: fonts.sansBold,
      fontSize: 14,
      color: t.text,
    },
    logoutConfirmBtn: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: radius.pill,
      backgroundColor: '#C0444F',
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoutConfirmBtnText: {
      fontFamily: fonts.sansBold,
      fontSize: 14,
      color: brand.white,
    },
  });
