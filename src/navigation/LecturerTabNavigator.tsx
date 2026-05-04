import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LecturerDashboardScreen from '../screens/lecturer/LecturerDashboardScreen';
import LecturerReportsScreen from '../screens/lecturer/LecturerReportsScreen';
import LecturerProfileScreen from '../screens/lecturer/LecturerProfileScreen';

const Tab = createBottomTabNavigator();

const TABS = [
  { name: 'LecturerDashboard', label: 'Dashboard', icon: 'dashboard' as const },
  { name: 'LecturerReports', label: 'Reports', icon: 'analytics' as const },
  { name: 'LecturerProfile', label: 'Profile', icon: 'person' as const },
];

function CustomTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route: any, index: number) => {
        const tab = TABS[index];
        const isFocused = state.index === index;
        return (
          <TouchableOpacity
            key={route.key}
            style={[styles.tabItem, isFocused && styles.tabItemActive]}
            onPress={() => navigation.navigate(route.name)}
            activeOpacity={0.75}
          >
            <MaterialIcons
              name={tab.icon}
              size={24}
              color={isFocused ? '#1d4ed8' : '#64748b'}
              style={{ marginBottom: 2 }}
            />
            <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function LecturerTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="LecturerDashboard" component={LecturerDashboardScreen} />
      <Tab.Screen name="LecturerReports" component={LecturerReportsScreen} />
      <Tab.Screen name="LecturerProfile" component={LecturerProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 14,
    marginHorizontal: 4,
  },
  tabItemActive: {
    backgroundColor: '#eff6ff',
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: '#64748b',
  },
  tabLabelActive: {
    color: '#1d4ed8',
  },
});
