import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarChart from '../../components/BarChart';
import { colors, spacing, radius, shadow } from '../../theme';
import { activeClass, monthlyAttendance } from '../../data/mockData';

const COURSE_STATS = [
  { code: 'CS301', name: 'Distributed Systems', rate: 85, color: colors.primary },
  { code: 'CS201', name: 'Algorithms', rate: 91, color: colors.secondary },
  { code: 'CS401', name: 'Machine Learning', rate: 78, color: '#f97316' },
];

export default function LecturerReportsScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <MaterialIcons name="supervisor-account" size={20} color={colors.primary} />
        </View>
        <Text style={styles.headerTitle}>GeoAttend</Text>
        <TouchableOpacity style={styles.iconBtn}>
          <MaterialIcons name="notifications" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.pageTitle}>
          <Text style={styles.pageTitleText}>Lecture Reports</Text>
          <Text style={styles.pageTitleSub}>Spring 2024 Semester</Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          {[
            { label: 'Avg Attendance', value: '85%', icon: 'analytics', color: colors.primary },
            { label: 'Total Sessions', value: '42', icon: 'event', color: colors.secondary },
            { label: 'Students', value: '120', icon: 'group', color: colors.tertiary },
          ].map((item) => (
            <View key={item.label} style={styles.summaryCard}>
              <MaterialIcons name={item.icon as any} size={24} color={item.color} />
              <Text style={[styles.summaryValue, { color: item.color }]}>{item.value}</Text>
              <Text style={styles.summaryLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Trend Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Monthly Attendance Trend</Text>
          <View style={styles.chartCard}>
            <BarChart data={monthlyAttendance} height={140} />
          </View>
        </View>

        {/* Course-by-course */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Course Breakdown</Text>
          <View style={styles.courseList}>
            {COURSE_STATS.map((course) => (
              <View key={course.code} style={styles.courseCard}>
                <View style={styles.courseLeft}>
                  <View style={[styles.courseCode, { backgroundColor: `${course.color}15` }]}>
                    <Text style={[styles.courseCodeText, { color: course.color }]}>{course.code}</Text>
                  </View>
                  <View>
                    <Text style={styles.courseName}>{course.name}</Text>
                    <Text style={styles.courseRate}>{course.rate}% attendance rate</Text>
                  </View>
                </View>
                <View style={styles.courseBar}>
                  <View style={styles.courseBarTrack}>
                    <View
                      style={[
                        styles.courseBarFill,
                        { width: `${course.rate}%`, backgroundColor: course.color },
                      ]}
                    />
                  </View>
                  <Text style={[styles.courseBarLabel, { color: course.color }]}>
                    {course.rate}%
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Export */}
        <TouchableOpacity
          style={styles.exportBtn}
          activeOpacity={0.85}
          onPress={() => {}}
        >
          <MaterialIcons name="download" size={20} color={colors.onPrimary} />
          <Text style={styles.exportBtnText}>Export Full Report</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    backgroundColor: '#FBFCFF',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    gap: spacing.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontFamily: 'Lexend_800ExtraBold',
    color: '#1d4ed8',
    letterSpacing: -0.5,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  pageTitleSub: { fontSize: 14, fontFamily: 'Inter_400Regular', color: colors.outline },
  summaryRow: { flexDirection: 'row', gap: spacing.gutter },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    padding: spacing.sm,
    alignItems: 'center',
    gap: 4,
    ...shadow.sm,
  },
  summaryValue: { fontSize: 22, fontFamily: 'Lexend_700Bold' },
  summaryLabel: { fontSize: 10, fontFamily: 'Inter_500Medium', color: colors.outline, textAlign: 'center' },
  section: { gap: spacing.sm },
  sectionTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: colors.onBackground },
  chartCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadow.sm,
  },
  courseList: { gap: spacing.sm },
  courseCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadow.sm,
  },
  courseLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  courseCode: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.md,
  },
  courseCodeText: { fontSize: 12, fontFamily: 'Inter_700Bold' },
  courseName: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: colors.onSurface },
  courseRate: { fontSize: 12, fontFamily: 'Inter_400Regular', color: colors.outline },
  courseBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  courseBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 4,
    overflow: 'hidden',
  },
  courseBarFill: { height: '100%', borderRadius: 4 },
  courseBarLabel: { fontSize: 13, fontFamily: 'Inter_700Bold', minWidth: 36, textAlign: 'right' },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: radius.xl,
    ...shadow.lg,
  },
  exportBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: colors.onPrimary },
});
