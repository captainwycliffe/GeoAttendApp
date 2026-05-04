import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import { useAppContext } from '../../context/AppContext';
import { colors, spacing, radius, shadow } from '../../theme';

const { width: SCREEN_W } = Dimensions.get('window');

// ─── Selfie Camera Modal ─────────────────────────────────────────────
function SelfieCameraModal({
  visible,
  onCapture,
  onClose,
}: {
  visible: boolean;
  onCapture: (uri: string) => void;
  onClose: () => void;
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const cameraRef = useRef<CameraView>(null);
  const [capturing, setCapturing] = useState(false);

  React.useEffect(() => {
    if (visible && !permission?.granted) {
      requestPermission();
    }
  }, [visible, permission]);

  const takePicture = async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        skipProcessing: false,
      });
      if (photo?.uri) {
        onCapture(photo.uri);
        onClose();
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to capture selfie. Please try again.');
    } finally {
      setCapturing(false);
    }
  };

  if (!visible) return null;

  if (!permission?.granted) {
    return (
      <View style={cameraStyles.overlay}>
        <View style={cameraStyles.permissionCard}>
          <MaterialIcons name="photo-camera" size={48} color={colors.primary} />
          <Text style={cameraStyles.permissionTitle}>Camera Access Needed</Text>
          <Text style={cameraStyles.permissionText}>
            We need camera access to capture your selfie for attendance verification.
          </Text>
          <TouchableOpacity style={cameraStyles.permissionBtn} onPress={requestPermission}>
            <Text style={cameraStyles.permissionBtnText}>Grant Permission</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} style={{ marginTop: 12 }}>
            <Text style={{ color: colors.outline, fontFamily: 'Inter_500Medium' }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={cameraStyles.overlay}>
      <CameraView ref={cameraRef} style={cameraStyles.camera} facing={facing}>
        {/* Camera overlay UI */}
        <View style={cameraStyles.cameraUI}>
          {/* Close button */}
          <TouchableOpacity style={cameraStyles.closeBtn} onPress={onClose}>
            <MaterialIcons name="close" size={28} color="white" />
          </TouchableOpacity>

          {/* Face guide overlay */}
          <View style={cameraStyles.faceGuide}>
            <View style={cameraStyles.faceGuideRing} />
          </View>

          {/* Bottom controls */}
          <View style={cameraStyles.bottomBar}>
            <TouchableOpacity
              style={cameraStyles.flipBtn}
              onPress={() => setFacing(facing === 'front' ? 'back' : 'front')}
            >
              <MaterialIcons name="flip-camera-ios" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[cameraStyles.captureBtn, capturing && cameraStyles.captureBtnActive]}
              onPress={takePicture}
              disabled={capturing}
            >
              <View style={cameraStyles.captureBtnInner} />
            </TouchableOpacity>

            <View style={{ width: 48 }} />
          </View>
        </View>
      </CameraView>
    </View>
  );
}

// ─── Map Preview ─────────────────────────────────────────────────────
function MapPreview() {
  const { userLocation, isInsideGeofence } = useAppContext();

  return (
    <View style={styles.mapPreview}>
      <View style={styles.mapPlaceholder}>
        <MaterialIcons name="map" size={48} color={colors.outlineVariant} />
        <Text style={styles.mapPlaceholderText}>Map View</Text>
        {userLocation && (
          <Text style={styles.mapCoords}>
            {userLocation.latitude.toFixed(6)}, {userLocation.longitude.toFixed(6)}
          </Text>
        )}
      </View>

      {/* Coordinates pill */}
      <View style={styles.coordPill}>
        <View style={styles.coordIcon}>
          <MaterialIcons
            name="location-on"
            size={18}
            color={isInsideGeofence ? colors.secondary : colors.error}
          />
        </View>
        <View>
          <Text style={styles.coordLabel}>Current Coordinates</Text>
          <Text style={styles.coordValue}>
            {userLocation
              ? `${userLocation.latitude.toFixed(4)}° N, ${userLocation.longitude.toFixed(4)}° E`
              : 'Locating...'}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ─── Main Screen ────────────────────────────────────────────────────
export default function AttendanceConfirmScreen() {
  const { submitAttendance, userLocation, isInsideGeofence } = useAppContext();
  const navigation = useNavigation<any>();
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [biometricVerified, setBiometricVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const btnScale = useRef(new Animated.Value(1)).current;

  const pressIn = () =>
    Animated.spring(btnScale, { toValue: 0.97, useNativeDriver: true, friction: 8 }).start();
  const pressOut = () =>
    Animated.spring(btnScale, { toValue: 1, useNativeDriver: true, friction: 8 }).start();

  // ─── Selfie Capture ──────────────────────────────────────────────
  const handleCaptureSelfie = () => {
    setShowCamera(true);
  };

  const onSelfieCaptured = (uri: string) => {
    setSelfieUri(uri);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  // ─── Biometric Authentication (Fingerprint / Face ID) ─────────────
  const handleBiometric = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) {
        Alert.alert('Not Supported', 'Your device does not support biometric authentication.');
        return;
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) {
        Alert.alert(
          'No Biometrics Set Up',
          'Please set up fingerprint or Face ID in your device settings first.'
        );
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify your identity for attendance',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
        requireConfirmation: false,
      });

      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setBiometricVerified(true);
        Alert.alert('Verified!', 'Biometric authentication successful.');
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Failed', 'Biometric verification failed. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Could not perform biometric authentication.');
    }
  };

  // ─── Submit Attendance ───────────────────────────────────────────
  const handleSubmit = () => {
    if (!isInsideGeofence) {
      Alert.alert('Outside Geofence', 'You must be inside the classroom to submit attendance.');
      return;
    }

    if (!selfieUri && !biometricVerified) {
      Alert.alert('Verification Required', 'Please capture a selfie OR verify with biometrics.');
      return;
    }

    setSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    // Simulate API call
    setTimeout(() => {
      submitAttendance();
      setSubmitting(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Attendance Recorded!',
        'Your attendance has been successfully verified and submitted.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }, 1500);
  };

  const canSubmit = isInsideGeofence && (selfieUri || biometricVerified);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Selfie Camera Modal */}
      <SelfieCameraModal
        visible={showCamera}
        onCapture={onSelfieCaptured}
        onClose={() => setShowCamera(false)}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confirm Attendance</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Location Status */}
        <View style={styles.locationRow}>
          <Text style={styles.locationTitle}>Location Verified</Text>
          <View style={[styles.insideBadge, !isInsideGeofence && styles.outsideBadge]}>
            <MaterialIcons
              name={isInsideGeofence ? 'check-circle' : 'location-off'}
              size={14}
              color={isInsideGeofence ? colors.secondary : colors.error}
            />
            <Text
              style={[
                styles.insideBadgeText,
                !isInsideGeofence && { color: colors.error },
              ]}
            >
              {isInsideGeofence ? 'Inside Geofence' : 'Outside Geofence'}
            </Text>
          </View>
        </View>

        {/* Map Preview with real location */}
        <MapPreview />

        {/* Verification Card */}
        <View style={styles.verifyCard}>
          <View style={styles.verifyHeader}>
            <Text style={styles.verifyTitle}>Verify Your Identity</Text>
            <Text style={styles.verifySub}>
              Complete at least one verification method to submit attendance.
            </Text>
          </View>

          {/* Selfie Section */}
          <View style={styles.methodCard}>
            <View style={styles.methodHeader}>
              <MaterialIcons name="photo-camera" size={20} color={colors.primary} />
              <Text style={styles.methodTitle}>Selfie Verification</Text>
              {selfieUri && (
                <View style={styles.verifiedChip}>
                  <MaterialIcons name="check" size={12} color={colors.secondary} />
                  <Text style={styles.verifiedChipText}>Done</Text>
                </View>
              )}
            </View>

            {selfieUri ? (
              <View style={styles.selfiePreviewContainer}>
                <Image source={{ uri: selfieUri }} style={styles.selfiePreview} />
                <TouchableOpacity
                  style={styles.retakeBtn}
                  onPress={() => setSelfieUri(null)}
                >
                  <MaterialIcons name="refresh" size={16} color={colors.primary} />
                  <Text style={styles.retakeBtnText}>Retake</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.captureBtnMain}
                onPress={handleCaptureSelfie}
                activeOpacity={0.85}
              >
                <MaterialIcons name="photo-camera" size={32} color={colors.onPrimary} />
                <Text style={styles.captureBtnText}>Capture Selfie</Text>
                <Text style={styles.captureBtnSub}>Use front-facing camera</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Biometric Section */}
          <View style={styles.methodCard}>
            <View style={styles.methodHeader}>
              <MaterialIcons name="fingerprint" size={20} color={colors.secondary} />
              <Text style={styles.methodTitle}>Biometric Verification</Text>
              {biometricVerified && (
                <View style={styles.verifiedChip}>
                  <MaterialIcons name="check" size={12} color={colors.secondary} />
                  <Text style={styles.verifiedChipText}>Done</Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.biometricBtn,
                biometricVerified && styles.biometricBtnVerified,
              ]}
              onPress={handleBiometric}
              activeOpacity={0.85}
            >
              <View
                style={[
                  styles.biometricBtnIcon,
                  biometricVerified && { backgroundColor: `${colors.secondaryContainer}60` },
                ]}
              >
                <MaterialIcons
                  name={biometricVerified ? 'check' : 'fingerprint'}
                  size={32}
                  color={biometricVerified ? colors.secondary : colors.secondary}
                />
              </View>
              <View style={styles.biometricBtnText}>
                <Text
                  style={[
                    styles.biometricBtnTitle,
                    biometricVerified && { color: colors.secondary },
                  ]}
                >
                  {biometricVerified ? 'Fingerprint Verified' : 'Scan Fingerprint'}
                </Text>
                <Text style={styles.biometricBtnSub}>
                  {biometricVerified
                    ? 'Identity confirmed via biometric'
                    : 'Use device fingerprint sensor'}
                </Text>
              </View>
              <MaterialIcons
                name={biometricVerified ? 'check-circle' : 'chevron-right'}
                size={24}
                color={biometricVerified ? colors.secondary : colors.outline}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Submit Button */}
        <View style={styles.submitSection}>
          <Animated.View style={{ transform: [{ scale: btnScale }] }}>
            <TouchableOpacity
              style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              onPressIn={pressIn}
              onPressOut={pressOut}
              disabled={!canSubmit || submitting}
              activeOpacity={0.9}
            >
              <MaterialIcons
                name={submitting ? 'hourglass-empty' : 'task-alt'}
                size={24}
                color={canSubmit ? colors.onPrimary : colors.onSurfaceVariant}
              />
              <Text
                style={[
                  styles.submitBtnText,
                  !canSubmit && { color: colors.onSurfaceVariant },
                ]}
              >
                {submitting ? 'Submitting...' : 'Submit Attendance'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {!isInsideGeofence && (
            <Text style={[styles.submitNote, { color: colors.error }]}>
              ⚠ You must be inside the classroom geofence to submit.
            </Text>
          )}

          {!selfieUri && !biometricVerified && isInsideGeofence && (
            <Text style={styles.submitNote}>
              Complete selfie or biometric verification to enable submission.
            </Text>
          )}

          <Text style={styles.submitNote}>
            Verification data is encrypted and institution-authorized.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Camera Modal Styles ─────────────────────────────────────────────
const cameraStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  cameraUI: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: 20,
  },
  closeBtn: {
    alignSelf: 'flex-start',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  faceGuide: {
    alignSelf: 'center',
    marginTop: 80,
  },
  faceGuideRing: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 30,
  },
  flipBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'white',
  },
  captureBtnActive: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    transform: [{ scale: 0.9 }],
  },
  captureBtnInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'white',
  },
  permissionCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: colors.background,
  },
  permissionTitle: {
    fontSize: 20,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onSurface,
    marginTop: 16,
  },
  permissionText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  permissionBtn: {
    marginTop: 24,
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  permissionBtnText: {
    color: colors.onPrimary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
  },
});

// ─── Main Screen Styles ────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#FBFCFF',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onSurface,
  },
  content: {
    padding: spacing.md,
    paddingBottom: 40,
    gap: spacing.md,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationTitle: {
    fontSize: 22,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onSurface,
  },
  insideBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  outsideBadge: {
    backgroundColor: `${colors.errorContainer}60`,
  },
  insideBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: colors.onSecondaryContainer,
  },
  mapPreview: {
    height: 192,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${colors.outlineVariant}40`,
    ...shadow.sm,
    backgroundColor: colors.surfaceContainerLow,
  },
  mapPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  mapPlaceholderText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: colors.outline,
  },
  mapCoords: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
  },
  coordPill: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: radius.xl,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  coordIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    backgroundColor: colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coordLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: colors.outline,
  },
  coordValue: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.onSurface,
  },
  verifyCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 24,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    ...shadow.sm,
  },
  verifyHeader: { alignItems: 'center', gap: 6 },
  verifyTitle: {
    fontSize: 20,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onSurface,
    textAlign: 'center',
  },
  verifySub: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 20,
  },
  methodCard: {
    gap: spacing.sm,
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  methodTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: colors.onSurface,
    flex: 1,
  },
  verifiedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  verifiedChipText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: colors.onSecondaryContainer,
  },
  captureBtnMain: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 8,
    ...shadow.md,
  },
  captureBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: colors.onPrimary,
  },
  captureBtnSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.75)',
  },
  selfiePreviewContainer: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  selfiePreview: {
    width: 120,
    height: 120,
    borderRadius: radius.xl,
    borderWidth: 3,
    borderColor: colors.secondary,
  },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  retakeBtnText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.outlineVariant,
  },
  dividerText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: colors.outline,
  },
  biometricBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  biometricBtnVerified: {
    borderColor: colors.secondary,
    backgroundColor: `${colors.secondaryContainer}20`,
  },
  biometricBtnIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.xl,
    backgroundColor: `${colors.secondaryContainer}40`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  biometricBtnText: { flex: 1 },
  biometricBtnTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: colors.onSurface,
  },
  biometricBtnSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.outline,
  },
  submitSection: { gap: spacing.sm },
  submitBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    ...shadow.lg,
  },
  submitBtnDisabled: {
    backgroundColor: colors.surfaceContainerHigh,
    shadowOpacity: 0,
    elevation: 0,
  },
  submitBtnText: {
    fontSize: 18,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onPrimary,
  },
  submitNote: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: colors.outline,
    letterSpacing: 0.2,
  },
});