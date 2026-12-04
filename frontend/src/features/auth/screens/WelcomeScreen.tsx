import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View, Text, Image, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { brand, fonts, spacing } from '@/shared/theme';
import { FadeInView } from '@/shared/components/FadeInView';
import { PressableScale } from '@/shared/components/PressableScale';
import { GradientButton } from '@/shared/components/GradientButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const heroScale = useRef(new Animated.Value(1.1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // slow zoom-out on the photo
    Animated.timing(heroScale, {
      toValue: 1,
      duration: 1800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    // soft white glow breathing in and out
    const ease = Easing.inOut(Easing.quad);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 4000, easing: ease, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 4000, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [heroScale, glow]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <Animated.Image
        source={require('../../../../assets/images/hero.jpeg')}
        style={[StyleSheet.absoluteFill, styles.hero, { transform: [{ scale: heroScale }] }]}
        resizeMode="cover"
      />

      {/* white light glow over the photo */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.45] }) },
        ]}
      >
        <LinearGradient
          colors={['rgba(255,255,255,0.7)', 'rgba(255,255,255,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.6 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* white veil that fades in from the bottom so the dark text stays readable */}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,248,252,0)', 'rgba(255,248,252,0.55)', 'rgba(255,248,252,0.92)']}
        locations={[0.4, 0.68, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.safe, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 0) + 40 }]}>
        <FadeInView delay={200} style={styles.logoRow}>
          <Image
            source={require('../../../../assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.brand}>Salonova</Text>
        </FadeInView>

        <View style={styles.bottom}>
          <FadeInView delay={400}>
            <Text style={styles.title}>Your Salon{'\n'}Workspace</Text>
          </FadeInView>
          <FadeInView delay={550}>
            <Text style={styles.subtitle}>Appointments, teams, and billing in one place.</Text>
          </FadeInView>

          <FadeInView delay={700}>
            <GradientButton
              title="Get Started"
              onPress={() => navigation.navigate('SignUp')}
              style={styles.cta}
            />
          </FadeInView>

          <FadeInView delay={850}>
            <PressableScale
              accessibilityRole="link"
              onPress={() => navigation.navigate('Login')}
              hitSlop={12}
              scaleTo={0.94}
              style={styles.loginWrap}
            >
              <Text style={styles.login}>login</Text>
            </PressableScale>
          </FadeInView>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: brand.cream },
  hero: { width: '100%', height: '100%' },
  safe: { flex: 1, justifyContent: 'space-between' },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  logo: { width: 40, height: 48, marginRight: spacing.md },
  brand: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: brand.white,
    letterSpacing: 1,
    textShadowColor: 'rgba(43,10,59,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  bottom: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  title: { fontFamily: fonts.display, fontSize: 44, lineHeight: 50, color: brand.fieldLabel },
  subtitle: { marginTop: 10, fontFamily: fonts.body, fontSize: 14, color: brand.fieldLabel },
  cta: { marginTop: spacing.lg },
  loginWrap: { alignSelf: 'center', marginTop: spacing.md },
  login: { color: brand.fieldLabel, fontFamily: fonts.bodyMedium, fontSize: 15 },
});