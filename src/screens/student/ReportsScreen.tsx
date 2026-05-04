import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import TopAppBar from '../../components/TopAppBar';
import BarChart from '../../components/BarChart';
import CircularProgress from '../../components/CircularProgress';
import { colors, spacing, radius, shadow } from '../../theme';
import {
  studentData,
  monthlyAttendance,
  recentClasses,
  AttendanceStatus,
} from '../../data/mockData';

const STATUS_CONFIG: Record<
  AttendanceStatus,
  { accent: string; badge: string; badgeText: string; label: string }
> = {
  present: {
    accent: colors.secondary,
    badge: `${colors.secondaryContainer}40`,
    badgeText: colors.secondary,
    label: 'Present',
  },
  absent: {
    accent: colors.error,
    badge: `${colors.errorContainer}60`,
    badgeText: colors.onErrorContainer,
    label: 'Absent',
  },
  late: {
    accent: '#f97316',
    badge: '#fff7ed',
    badgeText: '#ea580c',
    label: 'Late',
  },
};

export default function ReportsScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <TopAppBar title="GeoAttend" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Title */}
        <View style={styles.pageTitle}>
          <Text style={styles.pageTitleText}>Attendance Reports</Text>
          <Text style={styles.pageTitleSub}>Semester Overview: Spring 2024</Text>
        </View>

        {/* Summary Bento */}
        <View style={styles.summaryBento}>
          {/* Main Stats */}
          <View style={styles.statsCard}>
            <View style={styles.statsLeft}>
              <Text style={styles.statsComplianceLabel}>Total Compliance</Text>
              <Text style={styles.statsComplianceValue}>{studentData.attendanceRate}%</Text>
              <View style={styles.statsGrowthRow}>
                <MaterialIcons name="trending-up" size={16} color={colors.secondary} />
                <Text style={styles.statsGrowth}>+2.4% from last month</Text>
              </View>
            </View>
            <CircularProgress percentage={studentData.attendanceRate} size={88} />
          </View>

          {/* Consecutive Days Mini Card */}
          <View style={styles.consecutiveCard}>
            <Text style={styles.consecutiveLabel}>Perfect Attendance</Text>
            <Text style={styles.consecutiveValue}>{studentData.consecutiveDays}</Text>
            <Text style={styles.consecutiveSub}>Consecutive Days</Text>
          </View>
        </View>

        {/* Quick Stats Row */}
        <View style={styles.quickStats}>
          {[
            { label: 'Present', value: studentData.presentCount, color: colors.secondary },
            { label: 'Absent', value: studentData.absentCount, color: colors.error },
            { label: 'Late', value: studentData.lateCount, color: '#f97316' },
            { label: 'Total', value: studentData.totalClasses, color: colors.primary },
          ].map((stat) => (
            <View key={stat.label} style={styles.quickStatItem}>
              <Text style={[styles.quickStatValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={styles.quickStatLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Monthly Trend */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Attendance Trend</Text>
            <TouchableOpacity style={styles.periodPill} activeOpacity={0.7}>
              <Text style={styles.periodPillText}>Jan – Jun 2024</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.chartCard}>
            <BarChart data={monthlyAttendance} height={140} />
          </View>
        </View>

        {/* Recent Classes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Classes</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.viewAll}>View Full History</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.classList}>
            {recentClasses.map((cls) => {
              const cfg = STATUS_CONFIG[cls.status];
              return (
                <View key={cls.id} style={styles.classItem}>
                  <View style={[styles.classAccent, { backgroundColor: cfg.accent }]} />
                  <View style={styles.classBody}>
                    <View style={styles.classLeft}>
                      <View
                        style={[
                          styles.classIconWrap,
                          { backgroundColor: cfg.badge },
                        ]}
                      >
                        <MaterialIcons
                          name={cls.icon as any}
                          size={22}
                          color={cfg.accent}
                        />
                      </View>
                      <View>
                        <Text style={styles.className}>
                          {cls.code} – {cls.name}
                        </Text>
                        <Text style={styles.classDate}>
                          {cls.date} • {cls.time}
                        </Text>
                      </View>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: cfg.badge }]}>
                      <Text style={[styles.statusBadgeText, { color: cfg.badgeText }]}>
                        {cfg.label}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: spacing.md,
    paddingBottom: 100,
    gap: spacing.lg,
  },
  pageTitle: { gap: 2 },
  pageTitleText: {
    fontSize: 24,
    fontFamily: 'Lexend_600SemiBold',
    color: colors.onBackground,
  },
  pageTitleSub: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.outline,
  },
  summaryBento: {
    flexDirection: 'row',
    gap: spacing.gutter,
  },
  statsCard: {
    flex: 2,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: `${colors.outlineVariant}40`,
    ...shadow.md,
  },
  statsLeft: { gap: 2 },
  statsComplianceLabel: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: colors.outline,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statsComplianceValue: {
    fontSize: 36,
    fontFamily: 'Lexend_700Bold',
    color: colors.primary,
    letterSpacing: -1,
  },
  statsGrowthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  statsGrowth: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: colors.secondary,
  },
  consecutiveCard: {
    flex: 1,
    backgroundColor: colors.primaryContainer,
    borderRadius: radius.xl,
    padding: spacing.md,
    justifyContent: 'center',
    gap: 2,
    ...shadow.md,
  },
  consecutiveLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: colors.onPrimaryContainer,
    opacity: 0.8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  consecutiveValue: {
    fontSize: 36,
    fontFamily: 'Lexend_800ExtraBold',
    color: colors.onPrimary,
    letterSpacing: -1,
    marginTop: 4,
  },
  consecutiveSub: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: colors.onPrimaryContainer,
  },
  quickStats: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: `${colors.outlineVariant}40`,
    ...shadow.sm,
    overflow: 'hidden',
  },
  quickStatItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRightWidth: 1,
    borderRightColor: `${colors.outlineVariant}40`,
  },
  quickStatValue: {
    fontSize: 22,
    fontFamily: 'Lexend_700Bold',
  },
  quickStatLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: colors.outline,
    marginTop: 2,
  },
  section: { gap: spacing.sm },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: colors.onBackground,
  },
  periodPill: {
    borderWidth: 1,
    borderColor: `${colors.primary}30`,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  periodPillText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
  viewAll: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
  chartCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: `${colors.outlineVariant}30`,
    ...shadow.sm,
  },
  classList: { gap: spacing.gutter },
  classItem: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${colors.outlineVariant}30`,
    ...shadow.sm,
  },
  classAccent: { width: 4 },
  classBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  classLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  classIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  className: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: colors.onBackground,
  },
  classDate: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: colors.outline,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  statusBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
});
