import { Feather } from '@expo/vector-icons';
import MakeupLoader from './MakeupLoader';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StyleSheet,
  StatusBar,
  Animated,
  Easing,
  useWindowDimensions,
  Alert,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { signup } from '@/shared/services/auth.service';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { brand, fonts, spacing } from '@/shared/theme';
import { TextField } from '@/shared/components/TextField';
import { GradientButton } from '@/shared/components/GradientButton';
import { signUpSchema, SignUpForm } from '../schemas/signup.schema';
type Props = NativeStackScreenProps<RootStackParamList, 'SignUp'>;
type Errors = Partial<Record<keyof SignUpForm, string>>;

type SparkleTap = { id: number; x: number; y: number };

const GLITTER = ['#fff8fc', '#ffc7e3', '#fff2cc', '#edb4ff'];

function SparkleBurst({ tap, onDone }: { tap: SparkleTap; onDone: (id: number) => void }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(t, {
      toValue: 1, duration: 950, easing: Easing.out(Easing.quad),
      useNativeDriver: true, isInteraction: false,
    });
    animation.start(({ finished }) => { if (finished) onDone(tap.id); });
    return () => animation.stop();
  }, [t, tap.id, onDone]);

  const opacity = t.interpolate({ inputRange: [0, 0.14, 0.55, 1], outputRange: [0, 1, 0.85, 0] });
  const scale = t.interpolate({ inputRange: [0, 0.22, 1], outputRange: [0.35, 1, 0.25] });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: tap.x, top: tap.y }}>
      {Array.from({ length: 9 }, (_, i) => {
        const angle = (i * Math.PI * 2) / 8 - Math.PI / 2;
        const distance = i === 8 ? 0 : 17 + (i % 3) * 9;
        const size = i === 8 ? 22 : 9 + (i % 3) * 3;
        return (
          <Animated.Text key={i} allowFontScaling={false} style={{
            position: 'absolute', left: -size, top: -size, width: size * 2,
            height: size * 2, lineHeight: size * 2, textAlign: 'center',
            includeFontPadding: false, fontSize: size,
            color: GLITTER[i % GLITTER.length], textShadowColor: '#cb4d93',
            textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 5, opacity,
            transform: [
              { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * distance] }) },
              { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * distance] }) },
              { scale },
            ],
          }}>{i % 3 === 1 ? '•' : '✦'}</Animated.Text>
        );
      })}
    </View>
  );
}

const EMPTY: SignUpForm = {
  firstName: '',
  lastName: '',
  organisationName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

type From = 'up' | 'down' | 'left' | 'right';

// slides its content in from a side while fading in, after `delay` ms
function Reveal({
  delay = 0,
  from = 'up',
  style,
  children,
}: {
  delay?: number;
  from?: From;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const p = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(p, {
      toValue: 1,
      duration: 550,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [p, delay]);

  const dist = 40;
  const start = from === 'up' || from === 'right' ? dist : -dist;
  const move = p.interpolate({ inputRange: [0, 1], outputRange: [start, 0] });
  const transform = from === 'left' || from === 'right' ? [{ translateX: move }] : [{ translateY: move }];

  return <Animated.View style={[style, { opacity: p, transform }]}>{children}</Animated.View>;
}

export function SignUpScreen({ navigation }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { width } = useWindowDimensions();
  const R = 90; // big curve on the right
  const r = 28; // small curve on the left
  const heroH = width * 0.72 + r;
  const imgH = (width * 704) / 393; // photo is 393x704
  const shift = Math.min(imgH * 0.62, imgH - heroH); // how far the photo is moved up (never past its end)

  const sweep = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const ease = Easing.inOut(Easing.quad);
    const loops = [
      // white light sweeps across the photo every few seconds
      Animated.loop(
        Animated.sequence([
          Animated.delay(1500),
          Animated.timing(sweep, { toValue: 1, duration: 1600, easing: ease, useNativeDriver: true }),
          Animated.timing(sweep, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ),
      // slow zoom and soft white glow, in and out
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { toValue: 1, duration: 5000, easing: ease, useNativeDriver: true }),
          Animated.timing(glow, { toValue: 0, duration: 5000, easing: ease, useNativeDriver: true }),
        ]),
      ),
    ];
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [sweep, glow]);

  const [creatingAccount, setCreatingAccount] = useState(false);
  

  function openLogin(role: 'owner' | 'reception' | 'staff') {
  if (!creatingAccount) {
    navigation.navigate('Login', { role });
  }
}

  const nextSparkleId = useRef(0);
  const [bursts, setBursts] = useState<SparkleTap[]>([]);
  const removeBurst = useCallback((id: number) => {
    setBursts((current) => current.filter((tap) => tap.id !== id));
  }, []);

  const [form, setForm] = useState<SignUpForm>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});

  const set = (key: keyof SignUpForm) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async () => {
  const result = signUpSchema.safeParse(form);

  if (!result.success) {
    const fe = result.error.flatten().fieldErrors;

    setErrors({
      firstName: fe.firstName?.[0],
      lastName: fe.lastName?.[0],
      organisationName: fe.organisationName?.[0],
      email: fe.email?.[0],
      password: fe.password?.[0],
      confirmPassword: fe.confirmPassword?.[0],
    });

    return;
  }

  if (creatingAccount) return;

  setErrors({});
  Keyboard.dismiss();
  setCreatingAccount(true);

  try {
    const response = await signup({
  firstName: form.firstName.trim(),
  lastName: form.lastName.trim(),
  organisationName: form.organisationName.trim(),
  email: form.email.trim().toLowerCase(),
  password: form.password,
  confirmPassword: form.confirmPassword,
});

    console.log('Signup successful:', response);


    navigation.reset({
      index: 0,
      routes: [{ name: 'OwnerTabs' }],
    });

  } catch (error: any) {
    console.log('Signup error:', error);

    setCreatingAccount(false);

    Alert.alert(
      'Registration Failed',
      error.response?.data?.message ||
      error.message ||
      'Unable to create account. Please try again.'
    );
  }
};

  if (creatingAccount) return <MakeupLoader inline label="Loading..." />;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* 1. photo drops in from the top */}
        <Reveal from="down" delay={0}>
          <View style={[styles.hero, { height: heroH }]}>
            <Animated.View
              style={[StyleSheet.absoluteFill, { transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }] }]}
            >
              <Image
                source={require('../../../../assets/images/signup.jpg')}
                style={{ position: 'absolute', width, height: imgH, top: -shift }}
              />
            </Animated.View>

            <Animated.View
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.55] }) }]}
            >
              <LinearGradient
                colors={[`${brand.white}99`, `${brand.white}00`]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>

            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: -heroH * 0.2,
                width: 90,
                height: heroH * 1.4,
                transform: [
                  { translateX: sweep.interpolate({ inputRange: [0, 1], outputRange: [-140, width + 60] }) },
                  { rotate: '18deg' },
                ],
              }}
            >
              <LinearGradient
                colors={[`${brand.white}00`, `${brand.white}8C`, `${brand.white}00`]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>

            {/* big curve, bottom right: a lavender corner with a quarter circle cut out of it */}
            <View
              pointerEvents="none"
              style={{ position: 'absolute', left: width - R, top: heroH - r - R, width: R, height: R, overflow: 'hidden' }}
            >
              <View
                style={{
                  position: 'absolute',
                  left: -2 * R,
                  top: -2 * R,
                  width: 4 * R,
                  height: 4 * R,
                  borderRadius: 2 * R,
                  borderWidth: R,
                  borderColor: brand.lavender,
                }}
              />
            </View>

            {/* strip along the bottom, with the small curve on the left */}
            <View pointerEvents="none" style={[styles.panel, { height: r, borderTopLeftRadius: r }]} />

            {/* 2. headline slides in from the left */}
            <Reveal from="left" delay={300} style={styles.heroText}>
              <Text style={styles.heroTitle}>Glow Bold,{'\n'}Stay Iconic</Text>
              <Text style={styles.heroSub}>JOIN THE SALONOVA FAMILY</Text>
            </Reveal>

            {/* A single hit layer gives coordinates relative to the visible hero. */}
            <Pressable
              style={[StyleSheet.absoluteFill, { bottom: r }]}
              accessible={false}
              onPress={({ nativeEvent: { locationX: x, locationY: y } }) => {
                const tap = { id: ++nextSparkleId.current, x, y };
                setBursts((current) => [...current.slice(-5), tap]);
              }}
            />
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              {bursts.map((tap) => <SparkleBurst key={tap.id} tap={tap} onDone={removeBurst} />)}
            </View>
          </View>
        </Reveal>

        <View style={styles.form}>
          {/* 3. title */}
          <Reveal from="up" delay={450}>
            <Text style={styles.title}>Create Account</Text>
          </Reveal>

          {/* 4. fields, one after another, alternating sides */}
          <View style={styles.row}>
            <Reveal from="left" delay={600} style={styles.half}>
              <TextField
                label="First Name"
                placeholder="First name"
                value={form.firstName}
                onChangeText={set('firstName')}
                error={errors.firstName}
                autoCapitalize="words"
              />
            </Reveal>
            <Reveal from="right" delay={690} style={styles.half}>
              <TextField
                label="Last Name"
                placeholder="Last name"
                value={form.lastName}
                onChangeText={set('lastName')}
                error={errors.lastName}
                autoCapitalize="words"
              />
            </Reveal>
          </View>

          <Reveal from="left" delay={800}>
            <TextField
              label="Organisation Name"
              placeholder="Organisation"
              value={form.organisationName}
              onChangeText={set('organisationName')}
              error={errors.organisationName}
              autoCapitalize="words"
            />
          </Reveal>
          <Reveal from="right" delay={910}>
            <TextField
              label="Email"
              placeholder="you@salonova.com"
              value={form.email}
              onChangeText={set('email')}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </Reveal>
          <Reveal from="left" delay={1020}>
            <View>
              <TextField
                label="Password"
                placeholder="••••••••"
                value={form.password}
                onChangeText={set('password')}
                error={errors.password}
                secureTextEntry={!showPassword}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                onPress={() => setShowPassword(value => !value)}
                style={styles.passwordEye}
              >
                <Feather name={showPassword ? 'eye-off' : 'eye'} size={19} color={brand.rose} />
              </Pressable>
            </View>
          </Reveal>
          <Reveal from="right" delay={1130}>
            <View>
              <TextField
                label="Confirm Password"
                placeholder="••••••••"
                value={form.confirmPassword}
                onChangeText={set('confirmPassword')}
                error={errors.confirmPassword}
                secureTextEntry={!showConfirmPassword}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                onPress={() => setShowConfirmPassword(value => !value)}
                style={styles.passwordEye}
              >
                <Feather name={showConfirmPassword ? 'eye-off' : 'eye'} size={19} color={brand.rose} />
              </Pressable>
            </View>
          </Reveal>

          {/* 5. button and links */}
          <Reveal from="up" delay={1260}>
            <GradientButton title="Create Account" onPress={onSubmit} style={styles.createBtn} />
          </Reveal>

          <Reveal from="up" delay={1340} style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <Pressable hitSlop={10} onPress={() => openLogin('owner')}>
              <Text style={styles.loginLink}>Login</Text>
            </Pressable>
          </Reveal>

          <Reveal from="up" delay={1400} style={styles.orRow}>
            <View style={styles.line} />
            <Text style={styles.orText}>or</Text>
            <View style={styles.line} />
          </Reveal>

          <View style={styles.row}>
            <Reveal from="left" delay={1480} style={styles.half}>
              <GradientButton
                title="Continue with email"
                onPress={() => {/* TODO: Apple sign-in (iOS only) */}}
              />
            </Reveal>
            <Reveal from="right" delay={1560} style={styles.half}>
              <GradientButton
                title="Continue with Apple"
                onPress={() => {/* TODO: Apple sign-in (iOS only) */}}
              />
            </Reveal>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  passwordEye: { position: 'absolute', right: 6, top: 22, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  root: { flex: 1, backgroundColor: brand.lavender },
  scroll: { flexGrow: 1 },
  hero: { overflow: 'hidden', justifyContent: 'flex-end' },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: brand.lavender },
  heroText: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl + 28 },
  heroTitle: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, color: brand.fieldLabel },
  heroSub: { marginTop: 8, fontFamily: fonts.body, fontSize: 10, letterSpacing: 3, color: brand.fieldLabel },
  form: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl },
  title: { fontFamily: fonts.displayBold, fontSize: 38, textAlign: 'center', color: brand.fieldLabel },
  row: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1 },
  createBtn: { marginTop: spacing.lg },
  loginRow: { flexDirection: 'row', marginTop: spacing.md },
  loginText: { fontFamily: fonts.body, fontSize: 13, color: brand.plumDeep },
  loginLink: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: brand.rose,
    textDecorationLine: 'underline',
  },
  orRow: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.md },
  line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: brand.fieldBorder },
  orText: { marginHorizontal: spacing.md, fontFamily: fonts.body, fontSize: 12, color: brand.placeholder },
});