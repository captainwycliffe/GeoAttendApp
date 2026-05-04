import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../../context/AppContext';
import { colors, spacing, radius, shadow } from '../../theme';
import { lecturerData, activeClass } from '../../data/mockData';

export default function LecturerProfileScreen() {
  const { logout } = useAppContext();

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
        <View style={styles.profileCard}>
          <View style={styles.avatarLarge}>
            <MaterialIcons name="supervisor-account" size={48} color={colors.primary} />
          </View>
          <Text style={styles.name}>{lecturerData.name}</Text>
          <Text style={styles.dept}>{lecturerData.department}</Text>
          <View style={styles.idRow}>
            <MaterialIcons name="badge" size={14} color={colors.outline} />
            <Text style={styles.idText}>{lecturerData.employeeId}</Text>
          </View>
        </View>

        <View style={styles.statsCard}>
          {[
            { label: 'Active Courses', value: '3', color: colors.primary },
            { label: 'Students', value: '120', color: colors.secondary },
            { label: 'Avg Rate', value: '85%', color: colors.tertiary },
          ].map((s, i, arr) => (
            <React.Fragment key={s.label}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
              {i < arr.length - 1 && <View style={styles.statDivider} />}
            </React.Fragment>
          ))}
        </View>

        {[
          { icon: 'class', label: 'Manage Courses', color: colors.primary },
          { icon: 'people', label: 'Student Directory', color: colors.secondary },
          { icon: 'settings', label: 'Geofence Settings', color: colors.tertiary },
          { icon: 'help-outline', label: 'Help & Support', color: colors.outline },
        ].map((item, i, arr) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.menuItem, i < arr.length - 1 && styles.menuItemBorder]}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIcon, { backgroundColor: `${item.color}15` }]}>
              <MaterialIcons name={item.icon as any} size={20} color={item.color} />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <MaterialIcons name="chevron-right" size={20} color={colors.outline} />
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() =>
            Alert.alert('Logout', 'Are you sure?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Logout', style: 'destructive', onPress: logout },
            ])
          }
          activeOpacity={0.8}
        >
          <MaterialIcons name="logout" size={20} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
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
  iconBtn: { width: 40, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.md, paddingBottom: 100, gap: spacing.md },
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
    borderWidth: 3,
    borderColor: colors.primary,
    marginBottom: spacing.sm,
  },
  name: { fontSize: 22, fontFamily: 'Lexend_700Bold', color: colors.onBackground },
  dept: { fontSize: 14, fontFamily: 'Inter_500Medium', color: colors.onSurfaceVariant },
  idRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  idText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: colors.primary },
  statsCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.xl,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadow.sm,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 26, fontFamily: 'Lexend_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', color: colors.outline, marginTop: 2 },
  statDivider: { width: 1, height: 36, backgroundColor: colors.outlineVariant },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.md,
    gap: spacing.md,
    borderRadius: radius.xl,
    ...shadow.sm,
  },
  menuItemBorder: { marginBottom: 1 },
  menuIcon: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontFamily: 'Inter_500Medium', color: colors.onSurface },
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
  logoutText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: colors.error },
});
