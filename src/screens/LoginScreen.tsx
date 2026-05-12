import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { colors, spacing, radius, shadow } from '../theme';

const VALID_EMAIL = 'captainwycliffe@gmail.com';
const VALID_PASSWORD = '1q4r4r5t4r';

export default function LoginScreen() {
  const { login } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [loading, setLoading] = useState(false);

  const btnScale = useRef(new Animated.Value(1)).current;

  const pressIn = () =>
    Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start();
  const pressOut = () =>
    Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }).start();

  const handleLogin = (role: 'student' | 'lecturer') => {
    const emailMatch = email.trim().toLowerCase() === VALID_EMAIL;
    const passwordMatch = password === VALID_PASSWORD;
    setEmailError(!emailMatch);
    setPasswordError(!passwordMatch);
    if (!emailMatch || !passwordMatch) {
      Alert.alert('Login Failed', 'Invalid email or password.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      login(role);
    }, 600);
  };

  const handleDemoLogin = (role: 'student' | 'lecturer') => {
    setEmailError(false);
    setPasswordError(false);
    login(role);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Decorative background elements */}
      <View style={styles.bgTopRight} pointerEvents="none">
        <MaterialIcons name="school" size={280} color={colors.outlineVariant} style={{ opacity: 0.08 }} />
      </View>
      <View style={styles.bgBottomLeft} pointerEvents="none">
        <MaterialIcons name="history-edu" size={240} color={colors.outlineVariant} style={{ opacity: 0.06 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Branding */}
          <View style={styles.branding}>
            <View style={styles.logoBox}>
              <MaterialIcons name="location-on" size={40} color={colors.onPrimary} />
            </View>
            <Text style={styles.appTitle}>CheckIn</Text>
            <Text style={styles.appSubtitle}>
              Secure attendance verification for the modern academic campus.
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {/* Email Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, emailError && styles.inputError]}
                  placeholder="you@example.com"
                  placeholderTextColor={colors.outline}
                  value={email}
                  onChangeText={(t) => { setEmail(t); setEmailError(false); }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                />
                {emailError && (
                  <MaterialIcons
                    name="error"
                    size={20}
                    color={colors.error}
                    style={styles.inputSuffix}
                  />
                )}
              </View>
              {emailError && <Text style={styles.errorMsg}>Invalid email</Text>}
            </View>

            {/* Password Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Password</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, passwordError && styles.inputError]}
                  placeholder="••••••••"
                  placeholderTextColor={colors.outline}
                  value={password}
                  onChangeText={(t) => { setPassword(t); setPasswordError(false); }}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  style={styles.inputSuffix}
                  onPress={() => setShowPassword((v) => !v)}
                >
                  <MaterialIcons
                    name={showPassword ? 'visibility' : 'visibility-off'}
                    size={20}
                    color={colors.outline}
                  />
                </TouchableOpacity>
              </View>
              {passwordError && <Text style={styles.errorMsg}>Invalid password</Text>}
            </View>

            {/* Forgot Password */}
            <TouchableOpacity style={styles.forgotRow} activeOpacity={0.7}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Sign In Button */}
            <Animated.View style={{ transform: [{ scale: btnScale }] }}>
              <TouchableOpacity
                style={styles.signInBtn}
                onPress={() => handleLogin('student')}
                onPressIn={pressIn}
                onPressOut={pressOut}
                activeOpacity={0.9}
                disabled={loading}
              >
                <Text style={styles.signInBtnText}>
                  {loading ? 'Signing In...' : 'Sign In'}
                </Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Biometric Button */}
            <TouchableOpacity
              style={styles.biometricBtn}
              activeOpacity={0.85}
              onPress={() => handleLogin('student')}
            >
              <MaterialIcons name="fingerprint" size={22} color={colors.primary} />
              <Text style={styles.biometricBtnText}>Biometric Login</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.registrarText}>Contact Registrar</Text>
            </TouchableOpacity>

            {/* Demo switch */}
            <View style={styles.demoSection}>
              <Text style={styles.demoLabel}>Demo: Login as</Text>
              <View style={styles.demoRow}>
                <TouchableOpacity
                  style={styles.demoBtn}
                  onPress={() => handleDemoLogin('student')}
                  activeOpacity={0.8}
                >
                  <MaterialIcons name="person" size={16} color={colors.onPrimary} />
                  <Text style={styles.demoBtnText}>Student</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.demoBtn, styles.demoBtnSecondary]}
                  onPress={() => handleDemoLogin('lecturer')}
                  activeOpacity={0.8}
                >
                  <MaterialIcons name="supervisor-account" size={16} color={colors.primary} />
                  <Text style={[styles.demoBtnText, styles.demoBtnSecondaryText]}>Lecturer</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.trustRow}>
              <MaterialIcons name="verified-user" size={20} color={colors.outline} />
              <MaterialIcons name="gpp-good" size={20} color={colors.outline} />
              <MaterialIcons name="lock" size={20} color={colors.outline} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  bgTopRight: {
    position: 'absolute',
    top: -40,
    right: -40,
    zIndex: 0,
  },
  bgBottomLeft: {
    position: 'absolute',
    bottom: -40,
    left: -40,
    zIndex: 0,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    gap: spacing.lg,
  },
  branding: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    width: '100%',
    maxWidth: 400,
  },
  logoBox: {
    width: 72,
    height: 72,
    backgroundColor: colors.primaryContainer,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    ...shadow.md,
  },
  appTitle: {
    fontSize: 32,
    fontFamily: 'Lexend_700Bold',
    color: colors.primary,
    letterSpacing: -0.8,
  },
  appSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.surfaceVariant,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.sm,
  },
  fieldGroup: {
    gap: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: colors.outline,
    letterSpacing: 0.4,
    paddingLeft: 2,
  },
  inputRow: {
    position: 'relative',
  },
  input: {
    backgroundColor: colors.surfaceContainerLow,
    borderBottomWidth: 2,
    borderBottomColor: colors.outlineVariant,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
    paddingHorizontal: 16,
    paddingRight: 44,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: colors.onBackground,
  },
  inputError: {
    borderBottomColor: colors.error,
  },
  inputSuffix: {
    position: 'absolute',
    right: 12,
    top: '50%',
    marginTop: -10,
  },
  errorMsg: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: colors.error,
    paddingLeft: 4,
    letterSpacing: 0.2,
  },
  forgotRow: {
    alignItems: 'flex-end',
  },
  forgotText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: colors.primary,
  },
  signInBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    paddingVertical: 16,
    alignItems: 'center',
    ...shadow.lg,
  },
  signInBtnText: {
    fontSize: 18,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onPrimary,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.outlineVariant,
  },
  dividerText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: colors.outline,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  biometricBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.xl,
    paddingVertical: 14,
  },
  biometricBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    color: colors.primary,
  },
  footer: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.md,
    width: '100%',
    maxWidth: 400,
  },
  footerText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
  },
  registrarText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: colors.primary,
  },
  demoSection: {
    marginTop: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  demoLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: colors.outline,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  demoRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.full,
    ...shadow.sm,
  },
  demoBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: colors.onPrimary,
  },
  demoBtnSecondary: {
    backgroundColor: colors.primaryFixed,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  demoBtnSecondaryText: {
    color: colors.primary,
  },
  trustRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
    opacity: 0.4,
  },
});
