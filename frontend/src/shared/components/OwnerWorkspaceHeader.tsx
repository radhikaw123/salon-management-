import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts, spacing, useTheme } from '@/shared/theme';
import { GradientText } from './GradientText';
import { PressableScale } from './PressableScale';
import { WorkspaceHeader } from './WorkspaceHeader';
import { useSessionStore } from '@/shared/store/sessionStore';

type Props = { topInset: number; eyebrow: string; title: string; subtitle: string; onProfilePress: () => void };

export function OwnerWorkspaceHeader({ topInset, eyebrow, title, subtitle, onProfilePress }: Props) {
  const theme = useTheme();
  const initials = useSessionStore((s) => s.profile?.initials) ?? '';
  const dark = theme.mode === 'dark';
  return (
    <View style={[styles.wrap, { paddingTop: topInset + spacing.sm, backgroundColor: theme.bg }]}>
      <WorkspaceHeader caption="OWNER WORKSPACE" />
      <Text numberOfLines={1} style={[styles.eyebrow, { color: theme.textMuted }]}>{eyebrow}</Text>
      <View style={styles.row}>
        <View style={styles.copy}>
          <GradientText colors={theme.headingGradient} style={styles.title}>{title}</GradientText>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>{subtitle}</Text>
        </View>
        <PressableScale accessibilityRole="button" accessibilityLabel="Open profile" onPress={onProfilePress}>
          <LinearGradient colors={dark ? ['#FFFFFF', '#FFFFFF'] : theme.buttonGradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.avatar}>
           <Text style={[styles.initials, { color: dark ? '#000000' : theme.buttonText }]}>{initials}</Text>
          </LinearGradient>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  eyebrow: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 2, marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 4 },
  copy: { flex: 1, minWidth: 0 },
  title: { fontFamily: fonts.heading, fontSize: 34, lineHeight: 44 },
  subtitle: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, marginTop: 2 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 8px 16px rgba(107, 74, 58, 0.35)' },
  initials: { fontFamily: fonts.sansBold, fontSize: 16 },
});
