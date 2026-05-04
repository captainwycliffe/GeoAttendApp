import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppContext } from '../context/AppContext';
import LoginScreen from '../screens/LoginScreen';
import StudentTabNavigator from './StudentTabNavigator';
import LecturerTabNavigator from './LecturerTabNavigator';
import AttendanceConfirmScreen from '../screens/student/AttendanceConfirmScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { isLoggedIn, userRole } = useAppContext();

  if (!isLoggedIn) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
      </Stack.Navigator>
    );
  }

  if (userRole === 'student') {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="StudentTabs" component={StudentTabNavigator} />
        <Stack.Screen
          name="AttendanceConfirm"
          component={AttendanceConfirmScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LecturerTabs" component={LecturerTabNavigator} />
    </Stack.Navigator>
  );
}
