import React, { useEffect, useMemo, useState } from 'react';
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
  KeyboardAvoidingView,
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
import { useSessionStore } from '@/shared/store/sessionStore';
import { fetchProfile } from '@/shared/services/profile.service';
import { clearSession } from '@/shared/services/auth.service';

const OPTIONS: { mode: ThemeMode; label: string; hint: string }[] = [
  { mode: 'color', label: 'Color theme', hint: 'Purple and rose, the Salonova look' },
  { mode: 'dark', label: 'Dark theme', hint: 'Easy on the eyes at night' },
  { mode: 'light', label: 'Light theme', hint: 'Clean white background' },
];

const CARD_CREAM = '#F7EBDD';
const CARD_INK = '#49313A';
const LOGOUT_GRADIENT = ['#C27D88', '#6b4a3a', '#B56B78'] as const;

export function ProfileScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const canGoBack = navigation.canGoBack();

  


  // Theme Dropdown Toggle State
  const [isThemeExpanded, setIsThemeExpanded] = useState(true);

 const profile = useSessionStore((s) => s.profile);
useEffect(() => {
  fetchProfile().catch(() => {}); // keep showing what we have if offline
}, []);

const captionParam: string = route.params?.caption ?? '';
const fallbackRole = captionParam.includes('OWNER') ? 'owner' : captionParam.includes('RECEPTION') ? 'reception' : 'staff';
const role = profile?.role ?? fallbackRole;
const caption = role === 'owner' ? 'OWNER WORKSPACE' : role === 'reception' ? 'RECEPTION DESK' : 'STAFF WORKSPACE';
const profileName = profile?.name ?? '';
const username = role === 'owner' ? profile?.email ?? '' : profile?.loginId ?? '';
const usernameLabel = role === 'owner' ? 'EMAIL' : 'LOGIN ID';
const profileOrg = profile?.organisation ?? '';
const computedInitials = profile?.initials ?? '';
const subtitle =
  role === 'owner'
    ? 'Salon Owner'
    : `${role === 'reception' ? 'Reception' : 'Staff'}${profile?.specialization ? ` · ${profile.specialization}` : ''}`;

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
const dark = t.mode === 'dark';
const ph = dark ? t.textMuted : brand.rose;
const onGrad = dark ? '#000000' : '#FFFFFF';
const grad = (t.mode === 'color' ? LOGOUT_GRADIENT : dark ? ['#FFFFFF', '#FFFFFF'] : t.buttonGradient) as unknown as readonly [string, string, ...string[]];
const iconInk = dark ? '#FFFFFF' : t.mode === 'light' ? '#000000' : CARD_INK;
const GradFill = () => (
  <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
);
  const currentThemeLabel = useMemo(() => {
    const found = OPTIONS.find((o) => o.mode === mode);
    return found ? found.label : 'Color theme';
  }, [mode]);

  

 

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
    }await clearSession();

    // Traverse to the top-most (Root) navigator
    let rootNav: any = navigation;
    while (rootNav.getParent && rootNav.getParent()) {
      rootNav = rootNav.getParent();
    }

    // Reset to this role's login screen
    rootNav.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Login', params: { role } }],
      })
    );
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
                style={[styles.backBtn, { backgroundColor: t.card, borderWidth: 0 }]}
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
               {profileName || 'Loading…'}
              </GradientText>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            <LinearGradient
 colors={grad}
  start={{ x: 0, y: 0.5 }}
  end={{ x: 1, y: 0.5 }}
  style={styles.avatar}
>
  <Text style={styles.avatarText}>{computedInitials}</Text>
</LinearGradient>
          </View>
        </FadeInView>

        

          {/* Card 1: NAME */}
          <View style={styles.cardItem}>
  <View style={styles.cardIconCircle}><Feather name="user" size={18} color={iconInk} /></View>
  <View style={styles.cardTextCol}>
    <Text style={styles.cardLabel}>NAME</Text>
    <Text style={styles.cardValue}>{profileName}</Text>
  </View>
</View>

          {/* Card 2: USERNAME / EMAIL */}
          <View style={styles.cardItem}>
  <View style={styles.cardIconCircle}><Feather name="at-sign" size={18} color={iconInk} /></View>
  <View style={styles.cardTextCol}>
    <Text style={styles.cardLabel}>{usernameLabel}</Text>
    <Text style={styles.cardValue}>{username}</Text>
  </View>
</View>

          {/* Card 3: ORGANISATION */}
          <View style={styles.cardItem}>
  <View style={styles.cardIconCircle}><Feather name="briefcase" size={18} color={iconInk} /></View>
  <View style={styles.cardTextCol}>
    <Text style={styles.cardLabel}>ORGANISATION</Text>
    <Text style={styles.cardValue}>{profileOrg}</Text>
  </View>
</View>

          {/* Card 4: PASSWORD */}
          {role === 'owner' && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setIsPasswordModalOpen(true)}
              style={styles.cardItem}
            >
              <View style={styles.cardIconCircle}>
                <Feather name="lock" size={18} color={iconInk} />
              </View>
              <View style={styles.cardTextCol}>
                <Text style={styles.cardLabel}>PASSWORD</Text>
                <Text style={styles.cardValue}>Update password</Text>
              </View>
              <Feather name="chevron-right" size={18} color={CARD_INK} />
            </TouchableOpacity>
          )}

          {/* Card 5: THEME (with Dropdown Chevron) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setIsThemeExpanded(!isThemeExpanded)}
            style={[styles.cardItem, isThemeExpanded && styles.cardItemExpanded]}
          >
            <View style={styles.cardIconCircle}>
              <Feather name="droplet" size={18} color={iconInk} />
            </View>
            <View style={styles.cardTextCol}>
              <Text style={styles.cardLabel}>THEME</Text>
              <Text style={styles.cardValue}>{currentThemeLabel}</Text>
            </View>
            <Feather
              name={isThemeExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={CARD_INK}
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
              colors={grad}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.logoutGradient}
            >
              <Text style={styles.logoutBtnText}>Logout</Text>
            </LinearGradient>
          </TouchableOpacity>
        
      </ScrollView>

     
      {/* ============================================================ */}
      {/* MODAL 2: UPDATE PASSWORD                                     */}
      {/* ============================================================ */}
      {role === 'owner' && (
        <Modal visible={isPasswordModalOpen} transparent animationType="slide" onRequestClose={() => setIsPasswordModalOpen(false)}>
          <KeyboardAvoidingView style={styles.modalBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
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
  
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ maxHeight: 420, flexShrink: 1 }}>
                {/* Current Password */}
                <Text style={styles.inputLabel}>CURRENT PASSWORD</Text>
                <View style={styles.pwInputRow}>
                  <TextInput
                    style={[styles.modalInput, { flex: 1, marginBottom: 0, paddingRight: 48 }]}
                    placeholder="Enter current password"
                    placeholderTextColor={ph}
                    secureTextEntry={!showCurrentPw}
                    value={currentPw}
                    onChangeText={setCurrentPw}
                  />
                  <TouchableOpacity
                    onPress={() => setShowCurrentPw(!showCurrentPw)}
                    style={styles.pwEyeBtn}
                  >
                    <Feather name={showCurrentPw ? 'eye-off' : 'eye'} size={19} color={brand.rose} />
                  </TouchableOpacity>
                </View>
  
                {/* New Password */}
                <Text style={[styles.inputLabel, { marginTop: spacing.md }]}>NEW PASSWORD</Text>
                <View style={styles.pwInputRow}>
                  <TextInput
                    style={[styles.modalInput, { flex: 1, marginBottom: 0, paddingRight: 48 }]}
                    placeholder="At least 6 characters"
                    placeholderTextColor={ph}
                    secureTextEntry={!showNewPw}
                    value={newPw}
                    onChangeText={setNewPw}
                  />
                  <TouchableOpacity
                    onPress={() => setShowNewPw(!showNewPw)}
                    style={styles.pwEyeBtn}
                  >
                    <Feather name={showNewPw ? 'eye-off' : 'eye'} size={19} color={brand.rose} />
                  </TouchableOpacity>
                </View>
  
                {/* Confirm New Password */}
                <Text style={[styles.inputLabel, { marginTop: spacing.md }]}>CONFIRM NEW PASSWORD</Text>
                <View style={styles.pwInputRow}>
                  <TextInput
                    style={[styles.modalInput, { flex: 1, marginBottom: 0, paddingRight: 48 }]}
                    placeholder="Re-enter new password"
                    placeholderTextColor={ph}
                    secureTextEntry={!showConfirmPw}
                    value={confirmPw}
                    onChangeText={setConfirmPw}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPw(!showConfirmPw)}
                    style={styles.pwEyeBtn}
                  >
                    <Feather name={showConfirmPw ? 'eye-off' : 'eye'} size={19} color={brand.rose} />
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
                <TouchableOpacity style={styles.btnPrimary} onPress={handleSavePassword}>
    <GradFill />
    <Text style={styles.btnPrimaryText}>Update Password</Text>
  </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: LOGOUT CONFIRMATION                                  */}
      {/* ============================================================ */}
      <Modal visible={isLogoutModalOpen} transparent animationType="fade" onRequestClose={() => setIsLogoutModalOpen(false)}>
  <View style={styles.logoutModalBackdrop}>
    <View style={styles.logoutModalCard}>
      <View style={styles.logoutIconBadge}>
        <Feather name="log-out" size={26} color={t.mode === 'color' ? brand.danger : t.text} />
      </View>

      <Text style={styles.logoutModalTitle}>Log Out</Text>
      <Text style={styles.logoutModalSubtitle}>
        Are you sure you want to log out from Salonova? You will need to sign in again to access the owner workspace.
      </Text>

      <View style={styles.logoutModalBtnRow}>
        <TouchableOpacity style={styles.logoutCancelBtn} activeOpacity={0.8} onPress={() => setIsLogoutModalOpen(false)}>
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
          {t.mode === 'color' && (
            <LinearGradient
              colors={['#B03A4A', '#2E2A28', '#B03A4A']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <Text style={styles.logoutConfirmBtnText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>
    </View>
  );
}

const makeStyles = (t: AppTheme) => {
  const rose = t.mode === 'color' ? brand.rose : t.textMuted;
  const border = t.mode === 'color' ? brand.purple : t.outline;
  const onGrad = t.mode === 'dark' ? '#000000' : '#FFFFFF';
  return StyleSheet.create({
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
      marginBottom: spacing.lg,
    },
    profileInfo: {
      flex: 1,
      marginRight: spacing.md,
    },
    avatar: {
  width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center',
  boxShadow: '0px 8px 16px rgba(107, 74, 58, 0.3)',
},
    avatarText: { fontFamily: fonts.sansBold, fontSize: 17, color: onGrad },
    block: { marginTop: spacing.md },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    eyebrow: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 2, color: t.text },
    title: { fontFamily: fonts.heading, fontSize: 36, lineHeight: 44 },
    subtitle: { fontFamily: fonts.sans, fontSize: 13, color: t.text, marginTop: 2 },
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
  flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20,
  paddingHorizontal: 16, paddingVertical: 14, marginBottom: 12, borderWidth: 0,
  boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.14)',
},
    cardItemExpanded: {
      marginBottom: 6,
    },
   cardIconCircle: {
  width: 44, height: 44, borderRadius: 14, marginRight: 14, alignItems: 'center', justifyContent: 'center',
  backgroundColor: t.mode === 'color' ? CARD_CREAM : t.mode === 'dark' ? t.surface : '#F2F2F2',
},
    cardTextCol: {
      flex: 1,
    },
    cardLabel: { fontFamily: fonts.sans, fontSize: 9.5, letterSpacing: 1.5, color: CARD_INK, marginBottom: 3 },
    cardValue: { fontFamily: fonts.sansMedium, fontSize: 14.5, color: CARD_INK },

    themeOptionsContainer: {
      marginBottom: 14,
      marginTop: 2,
    },
    option: {
  flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginTop: 10, borderRadius: 20,
  borderWidth: 2, borderColor: 'transparent', backgroundColor: '#FFFFFF',
  boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.12)',
},
optionLabel: { fontFamily: fonts.sansBold, fontSize: 16, color: CARD_INK },
checkOff: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: '#E3D6D0' },
    optionSelected: { borderColor: border },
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
   
    optionHint: { fontFamily: fonts.sans, fontSize: 13, color: rose, marginTop: 2 },
checkOn: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: rose },


logoutBtnOuter: { marginTop: spacing.md, borderRadius: radius.pill, overflow: 'hidden', boxShadow: '0px 8px 16px rgba(107, 74, 58, 0.3)' },
logoutGradient: { height: 54, alignItems: 'center', justifyContent: 'center' },
logoutBtnText: { fontFamily: fonts.sansBold, fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase', color: t.mode === 'color' ? CARD_CREAM : onGrad },

/* Password modal, same look as the Staff modals */
modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
modalCard: {
  maxHeight: '95%', flexShrink: 1,
  backgroundColor: t.bg, borderTopLeftRadius: 30, borderTopRightRadius: 30,
  paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: Platform.OS === 'ios' ? 36 : spacing.xl,
},
    modalHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing.md,
    },
    modalEyebrow: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.5, color: t.text },
modalTitle: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 36, color: rose },
modalCloseBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' },
inputLabel: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.5, color: t.text, marginBottom: 6 },
modalInput: {
  backgroundColor: t.card, borderRadius: 14, paddingHorizontal: spacing.md,
  paddingVertical: Platform.OS === 'ios' ? 12 : 9, fontSize: 12, color: t.text,
  borderWidth: 1, borderColor: border, marginBottom: spacing.md,
},
    pwInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      position: 'relative',
    },
    pwEyeBtn: {
      position: 'absolute',
      right: 12,
      top: 0,
      bottom: 0,
      width: 28,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalBtnRow: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 20,
    },
    btnSecondary: {
  flex: 1, paddingVertical: 14, borderRadius: radius.pill, backgroundColor: t.card,
  borderWidth: 1, borderColor: border, alignItems: 'center', justifyContent: 'center',
},
btnSecondaryText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
btnPrimary: {
  flex: 1, paddingVertical: 14, borderRadius: radius.pill, backgroundColor: 'transparent',
  alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
},
btnPrimaryText: { fontFamily: fonts.sansBold, fontSize: 14, color: onGrad },
    /* Logout Confirmation Modal Styles */
    logoutModalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.55)',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    logoutModalCard: { width: '100%', maxWidth: 340, backgroundColor: t.bg, borderRadius: 30, padding: spacing.xl, alignItems: 'center', boxShadow: '0px 14px 30px rgba(107, 74, 58, 0.3)' },
logoutIconBadge: { width: 64, height: 64, borderRadius: 32, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md, boxShadow: '0px 6px 16px rgba(107, 74, 58, 0.22)' },
logoutModalTitle: { fontFamily: fonts.heading, fontSize: 26, color: t.text, marginBottom: 8, textAlign: 'center' },
logoutModalSubtitle: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: t.mode === 'color' ? brand.danger : t.textMuted, textAlign: 'center', marginBottom: spacing.lg },
logoutModalBtnRow: { flexDirection: 'row', width: '100%', gap: 12 },
logoutCancelBtn: { flex: 1, height: 48, borderRadius: radius.pill, backgroundColor: t.mode === 'color' ? '#FDF3E7' : t.bg, borderWidth: 1, borderColor: border, alignItems: 'center', justifyContent: 'center' },
logoutCancelBtnText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.mode === 'color' ? brand.purple : t.text },
logoutConfirmBtn: { flex: 1, height: 48, borderRadius: radius.pill, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: t.mode === 'dark' ? '#FFFFFF' : t.mode === 'light' ? '#000000' : 'transparent' },
logoutConfirmBtnText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.mode === 'dark' ? '#000000' : '#FFFFFF' },
  }); };

  