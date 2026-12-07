import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { StaffTabParamList } from '@/navigation/types';
import { brand, gradients, fonts, useTheme } from '@/shared/theme';
import { PressableScale } from '@/shared/components/PressableScale';
import { staffSummary } from '../mock';

// Round initials badge at the top right of the pages. Opens the Profile page.
export function StaffAvatar({ initials = staffSummary.initials }: { initials?: string }) {
  const t = useTheme();
  const navigation = useNavigation<BottomTabNavigationProp<StaffTabParamList>>();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel="Open profile"
      onPress={() => navigation.navigate('Profile')}
    >
            <LinearGradient
        colors={t.buttonGradient}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.avatar}
      >
        <Text style={styles.text}>{initials}</Text>
      </LinearGradient>
    </PressableScale>
  );
} 
 
const styles = StyleSheet.create({
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
        boxShadow: '0px 8px 16px rgba(107, 74, 58, 0.35)',
  },
  text: { fontFamily: fonts.sansBold, fontSize: 16, color: brand.white },
});