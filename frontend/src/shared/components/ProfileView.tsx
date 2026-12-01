import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, StatusBar, LayoutAnimation, Modal } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuthStore } from '@/shared/store/authStore';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  brand,
  fonts,
  radius,
  spacing,
  themes,
  useTheme,
  useThemeMode,
  type AppTheme,
  type ThemeMode,
} from '@/shared/theme';
import { GradientText } from './GradientText';
import { GradientButton } from './GradientButton';
import { WorkspaceHeader } from './WorkspaceHeader';
import { PressableScale } from './PressableScale';
import { FadeInView } from './FadeInView';

const OPTIONS: { mode: ThemeMode; label: string; hint: string }[] = [
  { mode: 'color', label: 'Color theme', hint: 'Purple and rose, the Salonova look' },
  { mode: 'dark', label: 'Dark theme', hint: 'Easy on the eyes at night' },
  { mode: 'light', label: 'Light theme', hint: 'Clean white background' },
];

 // change if your welcome screen has another route name

type Props = {
  caption: string;
  name: string;
  subtitle: string;
  username?: string;
  mobile?: string;
  onLogout?: () => void;
};

// Profile page shared by every role: detail cards, theme picker, logout
export function ProfileView({ caption, name, subtitle, username = '—', mobile = '—', onLogout }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const { mode, setMode } = useThemeMode();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [themeOpen, setThemeOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const toggleTheme = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setThemeOpen((v) => !v);
  };

  // clear the session here (token, user state) if you keep one, then go to the welcome screen
    // role comes from the page caption: RECEPTION DESK, OWNER WORKSPACE, STAFF WORKSPACE
  const role = caption.includes('RECEPTION') ? 'reception' : caption.includes('OWNER') ? 'owner' : 'staff';

  // clear the session, then open that role's login screen
  const logout = async () => {
    onLogout?.();
    try {
      await useAuthStore.getState().logout?.();
    } catch {}
    let root: any = navigation;
    while (root.getParent?.()) root = root.getParent();
    root.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login', params: { role } }] }));
  };

  const currentLabel = OPTIONS.find((o) => o.mode === mode)?.label ?? '';

  const details: { icon: React.ComponentProps<typeof Feather>['name']; label: string; value: string }[] = [
    { icon: 'user', label: 'NAME', value: name },
    { icon: 'at-sign', label: 'USERNAME', value: username },
    { icon: 'phone', label: 'MOBILE', value: mobile },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle={t.statusBar} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.sm }]}
      >
        <FadeInView>
          <WorkspaceHeader caption={caption} />
          <Text style={styles.eyebrow}>YOUR PROFILE</Text>
          <GradientText colors={t.headingGradient} style={styles.title}>
            {name}
          </GradientText>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </FadeInView>

        <View style={styles.block}>
          {details.map((d, i) => (
            <FadeInView key={d.label} delay={100 + i * 80}>
              <View style={styles.card}>
                <View style={styles.iconWrap}>
                  <Feather name={d.icon} size={18} color={t.accent} />
                </View>
                <View style={styles.cardText}>
                  <Text style={styles.label}>{d.label}</Text>
                  <Text style={styles.value} numberOfLines={1}>{d.value}</Text>
                </View>
              </View>
            </FadeInView>
          ))}

          <FadeInView delay={100 + details.length * 80}>
            <PressableScale accessibilityRole="button" accessibilityLabel="Change theme" onPress={toggleTheme} style={styles.card}>
              <View style={styles.iconWrap}>
                <Feather name="droplet" size={18} color={t.accent} />
              </View>
              <View style={styles.cardText}>
                <Text style={styles.label}>THEME</Text>
                <Text style={styles.value} numberOfLines={1}>{currentLabel}</Text>
              </View>
              <Feather name={themeOpen ? 'chevron-up' : 'chevron-down'} size={20} color={t.textMuted} />
            </PressableScale>
          </FadeInView>

          {themeOpen &&
            OPTIONS.map((o, i) => {
              const selected = o.mode === mode;
              const preview = themes[o.mode];
              return (
                <FadeInView key={o.mode} delay={i * 70}>
                  <PressableScale
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={o.label}
                    onPress={() => setMode(o.mode)}
                    style={[styles.card, styles.option, selected && styles.optionSelected]}
                  >
                    <View style={[styles.swatch, { backgroundColor: preview.bg, borderColor: preview.divider }]}>
                      <View style={[styles.swatchBar, { backgroundColor: preview.surface }]} />
                      <View style={[styles.swatchDot, { backgroundColor: preview.accent }]} />
                    </View>
                    <View style={styles.cardText}>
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
                </FadeInView>
              );
            })}

          <FadeInView delay={100 + (details.length + 1) * 80} style={styles.logout}>
            <GradientButton title="Logout" onPress={() => setConfirmOpen(true)} />
          </FadeInView>
        </View>
      </ScrollView>

      <Modal visible={confirmOpen} transparent animationType="fade" onRequestClose={() => setConfirmOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <View style={styles.dialogIcon}>
              <Feather name="log-out" size={24} color={brand.danger} />
            </View>
            <Text style={styles.dialogTitle}>Log Out</Text>
            <Text style={styles.dialogText}>
              Are you sure you want to log out from Salonova? You will need to sign in again to access your workspace.
            </Text>
            <View style={styles.dialogRow}>
              <PressableScale accessibilityRole="button" onPress={() => setConfirmOpen(false)} style={[styles.dialogBtn, styles.cancelBtn]}>
                <Text style={styles.cancelText}>Cancel</Text>
              </PressableScale>
              <PressableScale
                accessibilityRole="button"
                onPress={() => { setConfirmOpen(false); logout(); }}
                style={[styles.dialogBtn, styles.confirmBtn]}
              >
                <Text style={styles.confirmText}>Log Out</Text>
              </PressableScale>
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
    scroll: { paddingHorizontal: spacing.md, paddingBottom: 140 },
    block: { marginTop: spacing.md },
    eyebrow: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 2, color: t.textMuted, marginTop: spacing.md },
    title: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 46 },
    subtitle: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted, marginTop: 2 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      padding: 14,
      marginTop: 12,
      borderRadius: 20,
      backgroundColor: t.surface,
      boxShadow: '0px 8px 20px rgba(104, 51, 124, 0.14)',
    },
    iconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg },
    cardText: { flex: 1 },
    label: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.5, color: t.textMuted },
    value: { fontFamily: fonts.sansBold, fontSize: 16, color: t.text, marginTop: 2 },
    option: { borderWidth: 2, borderColor: 'transparent' },
    optionSelected: { borderColor: t.accent },
    swatch: { width: 58, height: 58, borderRadius: 16, borderWidth: 1, padding: 8, justifyContent: 'space-between' },
    swatchBar: { width: 32, height: 14, borderRadius: 6 },
    swatchDot: { width: 14, height: 14, borderRadius: 7 },
    optionLabel: { fontFamily: fonts.sansBold, fontSize: 16, color: t.text },
    optionHint: { fontFamily: fonts.sans, fontSize: 13, color: t.textMuted, marginTop: 2 },
    checkOn: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: t.accent },
    checkOff: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: t.divider },
    logout: { marginTop: spacing.xl },
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
    dialog: { width: '100%', maxWidth: 340, backgroundColor: t.surface, borderRadius: 24, padding: spacing.xl, alignItems: 'center', borderWidth: 1, borderColor: t.divider },
    dialogIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(192, 68, 79, 0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
    dialogTitle: { fontFamily: fonts.heading, fontSize: 22, color: t.text, marginBottom: 6, textAlign: 'center' },
    dialogText: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: t.textMuted, textAlign: 'center', marginBottom: spacing.lg },
    dialogRow: { flexDirection: 'row', width: '100%', gap: 12 },
    dialogBtn: { flex: 1, paddingVertical: 13, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
    cancelBtn: { backgroundColor: t.bg, borderWidth: 1, borderColor: t.divider },
    cancelText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    confirmBtn: { backgroundColor: brand.danger },
    confirmText: { fontFamily: fonts.sansBold, fontSize: 14, color: brand.white },
  });