import React from 'react';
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
import TopAppBar from '../../components/TopAppBar';
import { useAppContext } from '../../context/AppContext';
import { colors, spacing, radius, shadow } from '../../theme';
import { studentData } from '../../data/mockData';

const MENU_ITEMS = [
  { icon: 'notifications', label: 'Notification Settings', color: colors.primary },
  { icon: 'fingerprint', label: 'Biometric Setup', color: colors.secondary },
  { icon: 'lock', label: 'Privacy & Security', color: colors.tertiary },
  { icon: 'help-outline', label: 'Help & Support', color: colors.outline },
  { icon: 'info-outline', label: 'About GeoAttend', color: colors.outline },
];

export default function ProfileScreen() {
  const { logout } = useAppContext();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <TopAppBar title="GeoAttend" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarLarge}>
            <MaterialIcons name="person" size={48} color={colors.primary} />
          </View>
          <Text style={styles.profileName}>{studentData.name}</Text>
          <Text style={styles.profileProgram}>{studentData.program}</Text>
          <Text style={styles.profileSection}>{studentData.section}</Text>
          <View style={styles.profileIdRow}>
            <MaterialIcons name="badge" size={14} color={colors.outline} />
            <Text style={styles.profileId}>{studentData.studentId}</Text>
          </View>
        </View>

        {/* Attendance Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Semester Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: colors.primary }]}>
                {studentData.attendanceRate}%
              </Text>
              <Text style={styles.summaryLabel}>Compliance</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: colors.secondary }]}>
                {studentData.presentCount}
              </Text>
              <Text style={styles.summaryLabel}>Present</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: colors.error }]}>
                {studentData.absentCount}
              </Text>
              <Text style={styles.summaryLabel}>Absent</Text>
            </View>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.menuItem, i < MENU_ITEMS.length - 1 && styles.menuItemBorder]}
              activeOpacity={0.7}
            >
              <View style={[styles.menuIconWrap, { backgroundColor: `${item.color}15` }]}>
                <MaterialIcons name={item.icon as any} size={20} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <MaterialIcons name="chevron-right" size={20} color={colors.outline} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <MaterialIcons name="logout" size={20} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.versionRow}>
          <MaterialIcons name="verified-user" size={14} color={colors.outline} />
          <Text style={styles.versionText}>GeoAttend v1.0.0 • Secured</Text>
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
    gap: spacing.md,
  },
  profileCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xxl,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 4,
    ...shadow.md,
  },
  avatarLarge: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    backgroundColor: colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  profileName: {
    fontSize: 22,
    fontFamily: 'Lexend_700Bold',
    color: colors.onBackground,
  },
  profileProgram: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: colors.onSurfaceVariant,
  },
  profileSection: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.outline,
  },
  profileIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  profileId: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
  summaryCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.md,
    ...shadow.sm,
  },
  summaryTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  summaryGrid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: {
    fontSize: 28,
    fontFamily: 'Lexend_700Bold',
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: colors.outline,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.outlineVariant,
  },
  menuCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadow.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: `${colors.outlineVariant}50`,
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: colors.onSurface,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.error,
    backgroundColor: `${colors.errorContainer}30`,
  },
  logoutText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: colors.error,
  },
  versionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    opacity: 0.5,
  },
  versionText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.outline,
  },
});
