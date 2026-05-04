import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Modal,
  Alert,
  Pressable,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import TopAppBar from '../../components/TopAppBar';
import GeofenceMapView from '../../components/GeofenceMapView';
import { useAppContext } from '../../context/AppContext';
import { colors, spacing, radius, shadow } from '../../theme';
import { studentData, activeClass, schedule } from '../../data/mockData';

const NOTIFICATIONS = [
  {
    id: '1',
    icon: 'schedule' as const,
    color: colors.primary,
    bg: colors.primaryFixed,
    title: 'Class Starting Soon',
    body: 'CS301: Mobile Dev starts in 15 minutes at Room LT-04.',
    time: '9:45 AM',
    unread: true,
  },
  {
    id: '2',
    icon: 'check-circle' as const,
    color: colors.secondary,
    bg: colors.secondaryContainer,
    title: 'Attendance Confirmed',
    body: 'Your attendance for MA101 on Monday was recorded successfully.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: '3',
    icon: 'event-note' as const,
    color: colors.tertiary,
    bg: `${colors.tertiaryContainer}40`,
    title: 'Schedule Updated',
    body: 'Physics Lab (PH201) has been moved to Lab Block B, Room 204.',
    time: '2 days ago',
    unread: false,
  },
];

function NotificationsModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const slideAnim = useRef(new Animated.Value(400)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 400,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <Pressable style={notifStyles.backdrop} onPress={onClose}>
        <Animated.View
          style={[notifStyles.sheet, { transform: [{ translateY: slideAnim }] }]}
        >
          <Pressable>
            <View style={notifStyles.handle} />
            <View style={notifStyles.sheetHeader}>
              <Text style={notifStyles.sheetTitle}>Notifications</Text>
              <TouchableOpacity onPress={onClose} style={notifStyles.closeBtn} activeOpacity={0.7}>
                <MaterialIcons name="close" size={20} color={colors.onSurfaceVariant} />
              </TouchableOpacity>
            </View>

            {NOTIFICATIONS.map((n, i) => (
              <TouchableOpacity
                key={n.id}
                style={[notifStyles.notifRow, n.unread && notifStyles.notifRowUnread]}
                activeOpacity={0.75}
              >
                <View style={[notifStyles.notifIcon, { backgroundColor: n.bg }]}>
                  <MaterialIcons name={n.icon} size={20} color={n.color} />
                </View>
                <View style={notifStyles.notifBody}>
                  <View style={notifStyles.notifTitleRow}>
                    <Text style={notifStyles.notifTitle}>{n.title}</Text>
                    {n.unread && <View style={notifStyles.unreadDot} />}
                  </View>
                  <Text style={notifStyles.notifText}>{n.body}</Text>
                  <Text style={notifStyles.notifTime}>{n.time}</Text>
                </View>
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={notifStyles.clearBtn} activeOpacity={0.7} onPress={onClose}>
              <Text style={notifStyles.clearBtnText}>Mark all as read</Text>
            </TouchableOpacity>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

export default function DashboardScreen() {
  const { 
    isInsideGeofence, 
    toggleGeofence, 
    attendanceSubmitted,
    userLocation,
    distanceFromClassroom,
    locationError,
    refreshLocation,
  } = useAppContext();
  const navigation = useNavigation<any>();
  const btnScale = useRef(new Animated.Value(1)).current;
  const classCardScale = useRef(new Animated.Value(1)).current;
  const geofenceCardScale = useRef(new Animated.Value(1)).current;
  const mapCardScale = useRef(new Animated.Value(1)).current;

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifBadge, setNotifBadge] = useState(true);

  const spring = (anim: Animated.Value, toValue: number) =>
    Animated.spring(anim, { toValue, useNativeDriver: true, tension: 80, friction: 8 }).start();

  const pressIn = () => spring(btnScale, 0.97);
  const pressOut = () => spring(btnScale, 1);

  // ─── Handlers ────────────────────────────────────────────────────────────

  const handleAvatarPress = () => navigation.navigate('Profile');

  const handleNotificationPress = () => {
    setShowNotifications(true);
    setNotifBadge(false);
  };

  const handleClassCardPress = () => {
    Alert.alert(
      `${activeClass.code}: ${activeClass.fullName}`,
      [
        `Room: ${activeClass.room}`,
        `Time: ${activeClass.startTime} – ${activeClass.endTime}`,
        `Duration: ${activeClass.sessionDuration} in progress`,
        `Attendance: ${activeClass.presentCount}/${activeClass.totalCount} students present`,
      ].join('\n'),
      [{ text: 'Close' }]
    );
  };

  const handleGeofenceCardPress = () => {
    if (isInsideGeofence) {
      Alert.alert(
        'Inside Geofence',
        'Your GPS position is verified within the designated classroom zone. You are eligible to mark attendance.',
        [{ text: 'Got it' }]
      );
    } else {
      Alert.alert(
        'Outside Geofence',
        `You are approximately ${distanceFromClassroom.toFixed(0)} m from the classroom boundary. Move closer to mark attendance.`,
        [
          { text: 'Dismiss', style: 'cancel' },
          { text: 'Simulate Inside (Demo)', onPress: toggleGeofence },
        ]
      );
    }
  };

  const handleMapPress = () => {
    if (!isInsideGeofence) {
      Alert.alert(
        'Cannot Mark Attendance',
        'Move within 10 m of the classroom entrance to unlock attendance marking.',
        [{ text: 'OK' }]
      );
      return;
    }
    if (attendanceSubmitted) {
      Alert.alert('Already Submitted', 'Your attendance for this session has already been recorded.', [
        { text: 'OK' },
      ]);
      return;
    }
    navigation.navigate('AttendanceConfirm');
  };

  const handleViewAll = () => navigation.navigate('Reports');

  const handleScheduleCardPress = (item: typeof schedule[0]) => {
    Alert.alert(
      item.name,
      `Scheduled at ${item.time}\nStatus: ${item.faded ? 'Upcoming' : 'Active session'}`,
      [{ text: 'OK' }]
    );
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <TopAppBar
        onAvatarPress={handleAvatarPress}
        onNotificationPress={handleNotificationPress}
        notificationBadge={notifBadge}
        rightElement={
          <TouchableOpacity
            style={[styles.geofenceToggle, isInsideGeofence ? styles.toggleIn : styles.toggleOut]}
            onPress={toggleGeofence}
            activeOpacity={0.8}
          >
            <MaterialIcons
              name={isInsideGeofence ? 'location-on' : 'location-off'}
              size={14}
              color={isInsideGeofence ? colors.secondary : colors.error}
            />
            <Text style={[styles.toggleText, isInsideGeofence ? styles.toggleTextIn : styles.toggleTextOut]}>
              {isInsideGeofence ? 'Inside' : 'Outside'}
            </Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome */}
        <View style={styles.welcome}>
          <Text style={styles.welcomeTitle}>Hello, {studentData.firstName}</Text>
          <Text style={styles.welcomeSub}>Ready for your morning session?</Text>
        </View>

        {/* Active Class Card */}
        <Animated.View style={{ transform: [{ scale: classCardScale }] }}>
          <TouchableOpacity
            style={[styles.activeCard, { backgroundColor: colors.primary, borderLeftWidth: 0 }]}
            onPress={handleClassCardPress}
            onPressIn={() => spring(classCardScale, 0.97)}
            onPressOut={() => spring(classCardScale, 1)}
            activeOpacity={1}
          >
            <View style={styles.activeCardHeader}>
              <View>
                <Text style={[styles.activeLabel, { color: colors.onPrimary }]}>
                  Active Class
                </Text>
                <Text style={[styles.activeTitle, { color: colors.onPrimary }]}>
                  {activeClass.code}: {activeClass.shortName}
                </Text>
              </View>
              <View style={[styles.activeIcon, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
                <MaterialIcons name="terminal" size={24} color={colors.onPrimary} />
              </View>
            </View>
            <View style={styles.activeCardMeta}>
              <View style={styles.metaItem}>
                <MaterialIcons name="schedule" size={16} color={colors.onPrimary} />
                <Text style={[styles.metaText, { color: colors.onPrimary }]}>
                  {activeClass.startTime} – {activeClass.endTime}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <MaterialIcons name="meeting-room" size={16} color={colors.onPrimary} />
                <Text style={[styles.metaText, { color: colors.onPrimary }]}>Room {activeClass.room}</Text>
              </View>
            </View>
            <View style={styles.tapHint}>
              <MaterialIcons name="info-outline" size={12} color={colors.onPrimary} />
              <Text style={[styles.tapHintText, { color: colors.onPrimary }]}>Tap for session details</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Geofence Status Card */}
        <Animated.View style={{ transform: [{ scale: geofenceCardScale }] }}>
          <TouchableOpacity
            style={styles.geofenceCard}
            onPress={handleGeofenceCardPress}
            onPressIn={() => spring(geofenceCardScale, 0.97)}
            onPressOut={() => spring(geofenceCardScale, 1)}
            activeOpacity={1}
          >
            <View style={styles.geofenceLeft}>
              <View
                style={[
                  styles.geofenceIconWrap,
                  {
                    backgroundColor: isInsideGeofence
                      ? `${colors.secondaryContainer}30`
                      : `${colors.errorContainer}50`,
                  },
                ]}
              >
                <MaterialIcons
                  name={isInsideGeofence ? 'location-on' : 'location-off'}
                  size={28}
                  color={isInsideGeofence ? colors.secondary : colors.error}
                />
              </View>
              <View>
                <Text style={styles.geofenceLabel}>GPS Geofence Status</Text>
                <Text
                  style={[
                    styles.geofenceStatus,
                    { color: isInsideGeofence ? colors.secondary : colors.error },
                  ]}
                >
                  {isInsideGeofence ? 'Inside Classroom' : 'Outside Classroom'}
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.geofenceCheck,
                {
                  backgroundColor: isInsideGeofence
                    ? colors.secondaryContainer
                    : colors.errorContainer,
                },
              ]}
            >
              <MaterialIcons
                name={isInsideGeofence ? 'check' : 'close'}
                size={20}
                color={isInsideGeofence ? colors.secondary : colors.error}
              />
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Map */}
        <Animated.View style={[styles.mapCard, { transform: [{ scale: mapCardScale }] }]}>
          <TouchableOpacity
            onPress={handleMapPress}
            onPressIn={() => spring(mapCardScale, 0.98)}
            onPressOut={() => spring(mapCardScale, 1)}
            activeOpacity={1}
          >
            <GeofenceMapView isInside={isInsideGeofence} height={192} userLocation={userLocation} />

            {/* Outside overlay */}
            {!isInsideGeofence && (
              <View style={styles.outsideOverlay} pointerEvents="none">
                <View style={styles.outsideBadge}>
                  <View style={styles.outsideBadgeIcon}>
                    <MaterialIcons name="close" size={28} color={colors.error} />
                  </View>
                  <View>
                    <Text style={styles.outsideBadgeTitle}>Outside Classroom</Text>
                    <Text style={styles.outsideBadgeSub}>GPS Signal: Strong</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Inside location label */}
            {isInsideGeofence && (
              <View style={styles.locationPill} pointerEvents="none">
                <View style={styles.locationPulse} />
                <Text style={styles.locationPillText}>Location Verified via Satellite</Text>
              </View>
            )}

            {/* Tap-to-mark hint overlay when inside */}
            {isInsideGeofence && !attendanceSubmitted && (
              <View style={styles.mapTapHint} pointerEvents="none">
                <MaterialIcons name="touch-app" size={14} color={colors.onPrimary} />
                <Text style={styles.mapTapHintText}>Tap map to mark attendance</Text>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Outside warning detail */}
        {!isInsideGeofence && (
          <View style={styles.warningCard}>
            <View style={styles.warningAccent} />
            <View style={styles.warningBody}>
              <View style={styles.warningBadge}>
                <Text style={styles.warningBadgeText}>Attendance Blocked</Text>
              </View>
              <Text style={styles.warningTitle}>Advanced Calculus</Text>
              <Text style={styles.warningRoom}>Room 302 • 10:00 AM – 11:30 AM</Text>
              <View style={styles.warningAlert}>
                <MaterialIcons name="location-off" size={20} color={colors.error} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.warningAlertTitle}>Geofence Alert</Text>
                  <Text style={styles.warningAlertText}>
                    Please move closer to the classroom to mark attendance. You are currently{' '}
                    {userLocation ? `${distanceFromClassroom.toFixed(0)} meters` : 'calculating...'} away
                    from the designated zone.
                  </Text>
                  {locationError && (
                    <Text style={[styles.warningAlertText, { color: colors.error, marginTop: 4 }]}>
                      Error: {locationError}
                    </Text>
                  )}
                </View>
              </View>
              
              <TouchableOpacity 
                style={styles.refreshBtn} 
                onPress={refreshLocation}
                activeOpacity={0.7}
              >
                <MaterialIcons name="refresh" size={16} color={colors.primary} />
                <Text style={styles.refreshBtnText}>Refresh Location</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* CTA Button */}
        <View style={styles.ctaSection}>
          {isInsideGeofence && !attendanceSubmitted ? (
            <>
              <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                <TouchableOpacity
                  style={styles.markBtn}
                  onPress={() => navigation.navigate('AttendanceConfirm')}
                  onPressIn={pressIn}
                  onPressOut={pressOut}
                  activeOpacity={0.9}
                >
                  <MaterialIcons name="how-to-reg" size={24} color={colors.onPrimary} />
                  <Text style={styles.markBtnText}>Mark Attendance</Text>
                </TouchableOpacity>
              </Animated.View>
              <Text style={styles.ctaHint}>
                You have 15 minutes left to mark your attendance for this session.
              </Text>
            </>
          ) : attendanceSubmitted ? (
            <TouchableOpacity
              style={styles.submittedBanner}
              onPress={() => navigation.navigate('Reports')}
              activeOpacity={0.8}
            >
              <MaterialIcons name="check-circle" size={28} color={colors.secondary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.submittedTitle}>Attendance Marked!</Text>
                <Text style={styles.submittedSub}>
                  Successfully recorded for {activeClass.code} · Tap to view reports
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={colors.secondary} />
            </TouchableOpacity>
          ) : (
            <>
              <View style={styles.markBtnDisabled}>
                <MaterialIcons name="fingerprint" size={22} color="#94a3b8" />
                <Text style={styles.markBtnDisabledText}>Mark Attendance</Text>
              </View>
              <Text style={styles.ctaHint}>
                Verification requires you to be within 10 meters of the classroom entrance.
              </Text>
            </>
          )}
        </View>

        {/* Schedule */}
        <View style={styles.scheduleSection}>
          <View style={styles.scheduleTitleRow}>
            <Text style={styles.scheduleTitle}>Your Schedule</Text>
            <TouchableOpacity onPress={handleViewAll} activeOpacity={0.7}>
              <Text style={styles.scheduleViewAll}>View All →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.scheduleGrid}>
            {schedule.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.scheduleCard, item.faded && styles.scheduleCardFaded]}
                onPress={() => handleScheduleCardPress(item)}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name={item.icon as any}
                  size={24}
                  color={item.faded ? colors.onSurfaceVariant : colors.tertiary}
                />
                <View style={styles.scheduleBottom}>
                  <Text style={styles.scheduleTime}>{item.time}</Text>
                  <Text style={styles.scheduleName}>{item.name}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <NotificationsModal
        visible={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </SafeAreaView>
  );
}

// ─── Notification sheet styles ────────────────────────────────────────────────

const notifStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surfaceContainerLowest,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.md,
    paddingBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 16,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.outlineVariant,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceVariant,
    marginBottom: spacing.sm,
  },
  sheetTitle: {
    fontSize: 18,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onBackground,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 2,
  },
  notifRowUnread: {
    backgroundColor: `${colors.primaryFixed}60`,
  },
  notifIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  notifBody: { flex: 1, gap: 3 },
  notifTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  notifTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: colors.onBackground,
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  notifText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },
  notifTime: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: colors.outline,
  },
  clearBtn: {
    marginTop: spacing.md,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
  },
  clearBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
});

// ─── Dashboard styles ─────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: {
    padding: spacing.md,
    paddingBottom: 100,
    paddingTop: 0,
    gap: spacing.md,
  },
  welcome: { gap: 2 },
  welcomeTitle: {
    fontSize: 28,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onBackground,
    letterSpacing: -0.5,
  },
  welcomeSub: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
  },
  geofenceToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
    marginRight: 4,
  },
  toggleIn: {
    backgroundColor: `${colors.secondaryContainer}40`,
    borderColor: colors.secondary,
  },
  toggleOut: {
    backgroundColor: `${colors.errorContainer}60`,
    borderColor: colors.error,
  },
  toggleText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  toggleTextIn: { color: colors.secondary },
  toggleTextOut: { color: colors.error },
  activeCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    borderLeftWidth: 4,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadow.md,
  },
  activeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  activeLabel: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  activeTitle: {
    fontSize: 22,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onSurface,
    marginTop: 4,
  },
  activeIcon: {
    backgroundColor: `${colors.primaryContainer}18`,
    padding: 8,
    borderRadius: radius.lg,
  },
  activeCardMeta: { flexDirection: 'row', gap: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: colors.onSurfaceVariant },
  tapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  tapHintText: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: colors.outline,
  },
  geofenceCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: `${colors.outlineVariant}50`,
    ...shadow.sm,
  },
  geofenceLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  geofenceIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  geofenceLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', color: colors.onSurfaceVariant },
  geofenceStatus: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  geofenceCheck: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapCard: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${colors.outlineVariant}30`,
    ...shadow.sm,
  },
  outsideOverlay: {
    position: 'absolute',
    inset: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: `${colors.error}12`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outsideBadge: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1.5,
    borderColor: colors.error,
    borderRadius: radius.xl,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  outsideBadgeIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outsideBadgeTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: colors.error,
  },
  outsideBadgeSub: { fontSize: 12, fontFamily: 'Inter_500Medium', color: colors.onSurfaceVariant },
  locationPill: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.secondary,
  },
  locationPillText: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: colors.onSurface },
  mapTapHint: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: `${colors.primary}cc`,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mapTapHintText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: colors.onPrimary,
  },
  warningCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    flexDirection: 'row',
    overflow: 'hidden',
    ...shadow.sm,
  },
  warningAccent: { width: 4, backgroundColor: colors.error },
  warningBody: { flex: 1, padding: spacing.md, gap: spacing.sm },
  warningBadge: {
    alignSelf: 'flex-start',
    backgroundColor: `${colors.errorContainer}80`,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  warningBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: colors.onErrorContainer,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  warningTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: colors.onBackground },
  warningRoom: { fontSize: 13, fontFamily: 'Inter_400Regular', color: colors.onSurfaceVariant },
  warningAlert: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
    marginTop: 4,
  },
  warningAlertTitle: { fontSize: 13, fontFamily: 'Inter_700Bold', color: colors.onBackground },
  warningAlertText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
    lineHeight: 18,
    marginTop: 2,
  },
  ctaSection: { gap: spacing.sm },
  markBtn: {
    backgroundColor: colors.primary,
    borderRadius: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    ...shadow.lg,
  },
  markBtnText: { fontSize: 18, fontFamily: 'Lexend_700Bold', color: colors.onPrimary },
  markBtnDisabled: {
    backgroundColor: '#e2e8f0',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  markBtnDisabledText: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#94a3b8' },
  ctaHint: {
    textAlign: 'center',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: colors.onSurfaceVariant,
    paddingHorizontal: spacing.md,
    lineHeight: 18,
  },
  submittedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: `${colors.secondaryContainer}40`,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.secondary,
  },
  submittedTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', color: colors.secondary },
  submittedSub: { fontSize: 13, fontFamily: 'Inter_400Regular', color: colors.onSurfaceVariant },
  scheduleSection: { gap: spacing.sm },
  scheduleTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scheduleTitle: { fontSize: 18, fontFamily: 'Lexend_600SemiBold', color: colors.onBackground },
  scheduleViewAll: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: colors.primary },
  scheduleGrid: { flexDirection: 'row', gap: spacing.gutter },
  scheduleCard: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    padding: spacing.md,
    height: 128,
    justifyContent: 'space-between',
    ...shadow.sm,
  },
  scheduleCardFaded: { opacity: 0.6 },
  scheduleBottom: { gap: 2 },
  scheduleTime: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scheduleName: { fontSize: 15, fontFamily: 'Inter_700Bold', color: colors.onBackground },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    marginTop: 4,
  },
  refreshBtnText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
});
