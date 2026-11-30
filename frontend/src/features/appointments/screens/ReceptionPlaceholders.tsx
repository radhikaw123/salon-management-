import React, { useMemo } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { GradientText } from '@/shared/components/GradientText';
import { WorkspaceHeader } from '@/shared/components/WorkspaceHeader';
import { StaffAvatar } from '@/features/staff/components/StaffAvatar';
import { receptionist } from '../mock';

// Same look as the other reception pages until the real screens are built
function Placeholder({ eyebrow, title }: { eyebrow: string; title: string }) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <StatusBar barStyle={t.statusBar} />
      <View>
        <WorkspaceHeader caption="RECEPTION DESK" />
        <View style={styles.avatarSlot}>
          <StaffAvatar initials={receptionist.initials} />
        </View>
      </View>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <GradientText colors={t.headingGradient} style={styles.title}>{title}</GradientText>
      <Text style={styles.note}>Coming soon</Text>
    </View>
  );
}

export const ReceptionCustomersScreen = () => <Placeholder eyebrow="CLIENT DIRECTORY" title="Customers" />;
export const ReceptionBillingScreen = () => <Placeholder eyebrow="CHECKOUT" title="Billing" />;

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg, paddingHorizontal: spacing.md },
    avatarSlot: { position: 'absolute', right: 0, top: 6 },
    eyebrow: { fontFamily: fonts.sans, fontSize: 11, letterSpacing: 2, color: t.textMuted, marginTop: spacing.md },
    title: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 46, marginTop: 4 },
    note: { fontFamily: fonts.sans, fontSize: 14, color: t.textMuted, marginTop: spacing.sm },
  });
