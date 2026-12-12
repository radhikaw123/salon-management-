import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, useTheme } from '../theme';

const logoAsset = require('../../../assets/images/logo.png');

const HEADER_GRADIENT = ['#BA5C63', '#7A3273', '#3E104B', '#22062C'] as const;

interface SalonHeaderProps {
  rightActionIcon?: keyof typeof Ionicons.glyphMap;
  onRightActionPress?: () => void;
  rightActionVariant?: 'light' | 'dark' | 'gradient';
  profileInitials?: string;
  onProfilePress?: () => void;
}

export const SalonHeader: React.FC<SalonHeaderProps> = ({
  rightActionIcon = 'arrow-redo-outline',
  onRightActionPress,
  rightActionVariant = 'light',
  profileInitials,
  onProfilePress,
}) => {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
  const topPadding = Math.max(insets.top, statusBarHeight, 20) + spacing.sm;
  const isDark = rightActionVariant === 'dark';
  const isGradient = rightActionVariant === 'gradient';

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <StatusBar barStyle={theme.statusBar} />
      <View style={styles.leftRow}>
        <View style={styles.logoBadge}>
          <Image
            source={logoAsset}
            style={styles.logoImage}
            resizeMode="cover"
          />
        </View>
        <View>
          <Text style={[styles.brandTitle, { color: theme.text }]}>Salonova</Text>
          <Text style={[styles.brandSubtitle, { color: theme.textMuted }]}>SALON STUDIO</Text>
        </View>
      </View>

      {profileInitials ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Open profile and theme appearance"
          activeOpacity={0.8}
          onPress={onProfilePress}
          style={styles.profileAvatarBtn}
        >
          <LinearGradient
            colors={theme.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.profileAvatarGradient}
          >
            <Text style={styles.profileAvatarText}>{profileInitials}</Text>
          </LinearGradient>
        </TouchableOpacity>
      ) : isGradient ? (
        <TouchableOpacity
          style={styles.gradientBtnOuter}
          activeOpacity={0.8}
          onPress={onRightActionPress}
        >
          <LinearGradient
            colors={HEADER_GRADIENT}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.gradientBtn}
          >
            <Ionicons
              name={rightActionIcon}
              size={18}
              color={colors.white}
            />
          </LinearGradient>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[
            styles.iconCircle,
            { backgroundColor: isDark ? colors.plumDeep : theme.surface, borderColor: theme.divider },
            isDark && styles.iconCircleDark,
          ]}
          activeOpacity={0.8}
          onPress={onRightActionPress}
        >
          <Ionicons
            name={rightActionIcon}
            size={18}
            color={isDark ? colors.white : theme.text}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.plumDeep,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    overflow: 'hidden',
  },
  logoImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.plumDeep,
    letterSpacing: -0.3,
  },
  brandSubtitle: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1.5,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconCircleDark: {
    backgroundColor: colors.plumDeep,
    borderColor: colors.plumDeep,
  },
  gradientBtnOuter: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#2B0A3B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  gradientBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarBtn: {
    borderRadius: 20,
    shadowColor: '#2B0A3B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  profileAvatarGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
