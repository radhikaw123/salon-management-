import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, StatusBar, LayoutAnimation } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  fonts,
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

const WELCOME_ROUTE = 'Welcome'; // change if your welcome screen has another route name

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

  const toggleTheme = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setThemeOpen((v) => !v);
  };

  // clear the session here (token, user state) if you keep one, then go to the welcome screen
  const logout = () => {
    onLogout?.();
    let root: any = navigation;
    while (root.getParent?.()) root = root.getParent();
    root.dispatch(CommonActions.reset({ index: 0, routes: [{ name: WELCOME_ROUTE }] }));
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
            <GradientButton title="Logout" onPress={logout} />
          </FadeInView>
        </View>
      </ScrollView>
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
  });