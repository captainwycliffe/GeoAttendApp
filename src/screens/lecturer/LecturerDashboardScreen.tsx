import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius, shadow } from '../../theme';
import { activeClass, studentRoster, RosterStatus } from '../../data/mockData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const STATUS_CONFIG: Record<
  RosterStatus,
  { color: string; bg: string; label: string; icon: string }
> = {
  present: {
    color: colors.secondary,
    bg: `${colors.secondaryContainer}30`,
    label: 'Present',
    icon: 'verified',
  },
  absent: {
    color: colors.error,
    bg: `${colors.errorContainer}40`,
    label: 'Absent',
    icon: 'block',
  },
  pending: {
    color: colors.primary,
    bg: `${colors.primaryFixed}60`,
    label: 'Pending',
    icon: 'hourglass-empty',
  },
  late: {
    color: '#f97316',
    bg: '#fff7ed',
    label: 'Late',
    icon: 'schedule',
  },
};

export default function LecturerDashboardScreen() {
  const insets = useSafeAreaInsets();
  const [sessionActive, setSessionActive] = useState(true);

  const presentCount = studentRoster.filter((s) => s.status === 'present').length;
  const totalCount = activeClass.totalCount;
  const percentage = Math.round((activeClass.presentCount / totalCount) * 100);

  const handleCloseSession = () => {
    Alert.alert('Close Session', 'Are you sure you want to close this attendance session?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Close', style: 'destructive', onPress: () => setSessionActive(false) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      {/* Top App Bar */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <MaterialIcons name="supervisor-account" size={20} color={colors.primary} />
          </View>
          <Text style={styles.headerTitle}>Lecturer Dashboard</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn}>
            <MaterialIcons name="notifications" size={24} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <MaterialIcons name="more-vert" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 100 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Session Bento */}
        <View style={styles.bentoRow}>
          {/* Session card */}
          <View style={styles.sessionCard}>
            <View style={styles.sessionAccent} />
            <View style={styles.sessionCardInner}>
              <View style={styles.sessionTop}>
                <View>
                  <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveBadgeText}>Live Session</Text>
                  </View>
                  <Text style={styles.sessionCode}>
                    {activeClass.code} – {activeClass.room}
                  </Text>
                  <Text style={styles.sessionSubject}>{activeClass.fullName}</Text>
                </View>
                <View style={styles.sessionCount}>
                  <Text style={styles.sessionCountValue}>
                    {activeClass.presentCount}
                    <Text style={styles.sessionCountTotal}>/{totalCount}</Text>
                  </Text>
                  <Text style={styles.sessionCountLabel}>STUDENTS PRESENT</Text>
                </View>
              </View>
              {/* Progress bar */}
              <View style={styles.progressRow}>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${percentage}%` }]} />
                </View>
                <Text style={styles.progressLabel}>{percentage}%</Text>
              </View>
            </View>
          </View>

          {/* Geofence status mini */}
          <View style={styles.geofenceCard}>
            <MaterialIcons
              name="location-on"
              size={80}
              color="rgba(255,255,255,0.12)"
              style={styles.geofenceBgIcon}
            />
            <Text style={styles.geofenceTitle}>Geofence Status</Text>
            <Text style={styles.geofenceSub}>Verified: LT-04 Wing B</Text>
            <View style={styles.geofenceTimePill}>
              <MaterialIcons name="timer" size={14} color={colors.onPrimaryContainer} />
              <Text style={styles.geofenceTimeText}>
                Started {activeClass.sessionDuration} ago
              </Text>
            </View>
          </View>
        </View>

        {/* Roster Header */}
        <View style={styles.rosterHeader}>
          <Text style={styles.rosterTitle}>Attendance Roster</Text>
          <TouchableOpacity
            style={[styles.closeSessionBtn, !sessionActive && styles.closeSessionBtnDisabled]}
            onPress={handleCloseSession}
            disabled={!sessionActive}
            activeOpacity={0.8}
          >
            <MaterialIcons name="close" size={16} color={sessionActive ? colors.primary : colors.outline} />
            <Text style={[styles.closeSessionText, !sessionActive && { color: colors.outline }]}>
              {sessionActive ? 'Close Attendance' : 'Session Closed'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Roster Table */}
        <View style={styles.rosterCard}>
          {/* Table header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeadCell, { flex: 2 }]}>Student Name</Text>
            <Text style={[styles.tableHeadCell, { flex: 1.5 }]}>Student ID</Text>
            <Text style={[styles.tableHeadCell, { flex: 1 }]}>Status</Text>
          </View>

          {/* Rows */}
          {studentRoster.map((student, i) => {
            const cfg = STATUS_CONFIG[student.status];
            return (
              <View
                key={student.id}
                style={[styles.tableRow, i < studentRoster.length - 1 && styles.tableRowBorder]}
              >
                {/* Name */}
                <View style={[styles.tableCell, { flex: 2 }]}>
                  <View style={styles.initialsAvatar}>
                    <Text style={styles.initialsText}>{student.initials}</Text>
                  </View>
                  <Text style={styles.studentName}>{student.name}</Text>
                </View>
                {/* ID */}
                <View style={[styles.tableCell, { flex: 1.5 }]}>
                  <Text style={styles.studentId}>{student.studentId}</Text>
                </View>
                {/* Status */}
                <View style={[styles.tableCell, { flex: 1, justifyContent: 'flex-end' }]}>
                  <View style={[styles.statusChip, { backgroundColor: cfg.bg }]}>
                    <View style={[styles.statusDot, { backgroundColor: cfg.color }]} />
                    <Text style={[styles.statusLabel, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                </View>
              </View>
            );
          })}

          {/* View All */}
          <TouchableOpacity style={styles.viewAllRow} activeOpacity={0.7}>
            <Text style={styles.viewAllText}>View All {totalCount} Students</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Export FAB - Fixed at bottom */}
      <View style={[styles.fabContainer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={styles.fabBtn}
          onPress={() =>
            Alert.alert('Export', 'Choose format', [
              { text: 'PDF', onPress: () => Alert.alert('Exporting', 'PDF export started') },
              { text: 'Excel', onPress: () => Alert.alert('Exporting', 'Excel export started') },
              { text: 'Cancel', style: 'cancel' },
            ])
          }
          activeOpacity={0.85}
        >
          <MaterialIcons name="ios-share" size={20} color={colors.onPrimary} />
          <Text style={styles.fabText}>Export Report</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: 12,
    backgroundColor: '#FBFCFF',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Lexend_700Bold',
    color: '#1d4ed8',
  },
  headerRight: { flexDirection: 'row', gap: 2 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  bentoRow: { flexDirection: 'row', gap: spacing.gutter },
  sessionCard: {
    flex: 2,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    overflow: 'hidden',
    flexDirection: 'row',
    ...shadow.md,
  },
  sessionAccent: { width: 4, backgroundColor: colors.secondary },
  sessionCardInner: { flex: 1, padding: spacing.md, gap: spacing.md },
  sessionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: `${colors.secondaryContainer}40`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.secondary },
  liveBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sessionCode: {
    fontSize: 20,
    fontFamily: 'Lexend_700Bold',
    color: colors.primary,
  },
  sessionSubject: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  sessionCount: { alignItems: 'flex-end' },
  sessionCountValue: {
    fontSize: 26,
    fontFamily: 'Lexend_700Bold',
    color: colors.primary,
  },
  sessionCountTotal: {
    fontSize: 16,
    color: colors.onSurfaceVariant,
    fontFamily: 'Inter_400Regular',
  },
  sessionCountLabel: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    color: colors.onSurfaceVariant,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  progressTrack: {
    flex: 1,
    height: 10,
    backgroundColor: colors.surfaceContainer,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.secondary,
    borderRadius: 5,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  progressLabel: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    color: colors.onSurface,
    minWidth: 36,
    textAlign: 'right',
  },
  geofenceCard: {
    flex: 1,
    backgroundColor: colors.primaryContainer,
    borderRadius: radius.xl,
    padding: spacing.md,
    justifyContent: 'center',
    gap: 4,
    overflow: 'hidden',
    ...shadow.md,
  },
  geofenceBgIcon: {
    position: 'absolute',
    right: -20,
    top: -20,
  },
  geofenceTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: colors.onPrimary,
  },
  geofenceSub: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: colors.onPrimaryContainer,
  },
  geofenceTimePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: radius.md,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  geofenceTimeText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: colors.onPrimaryContainer,
  },
  rosterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  rosterTitle: {
    fontSize: 22,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onBackground,
  },
  closeSessionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.xl,
  },
  closeSessionBtnDisabled: {
    borderColor: colors.outlineVariant,
  },
  closeSessionText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
  rosterCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${colors.outlineVariant}30`,
    ...shadow.md,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    backgroundColor: colors.surfaceContainerLow,
    borderBottomWidth: 1,
    borderBottomColor: `${colors.outlineVariant}30`,
  },
  tableHeadCell: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  tableRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: `${colors.outlineVariant}15`,
  },
  tableCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  initialsAvatar: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: colors.onSurfaceVariant,
  },
  studentName: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.onBackground,
    flex: 1,
  },
  studentId: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusLabel: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
  },
  viewAllRow: {
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: `${colors.surfaceContainerLow}80`,
    borderTopWidth: 1,
    borderTopColor: `${colors.outlineVariant}20`,
  },
  viewAllText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
  fabContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: 12,
    backgroundColor: 'rgba(251, 252, 255, 0.95)',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  fabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderRadius: radius.xl,
    width: '100%',
    ...shadow.lg,
  },
  fabText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    color: colors.onPrimary,
  },
});