import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

type UserRole = 'student' | 'lecturer';

// ─── JKUAT New Science Complex ─────────────────────────────────────────
const CLASSROOM_LOCATION = {
  latitude: -1.0987572,
  longitude: 37.0131945,
};
const GEOFENCE_RADIUS_METERS = 10;

// Haversine formula: distance in meters between two lat/lng points
function getDistanceInMeters(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

interface AppContextType {
  // Auth
  isLoggedIn: boolean;
  userRole: UserRole;
  login: (role: UserRole) => void;
  logout: () => void;

  // Geofence (now REAL GPS based)
  isInsideGeofence: boolean;
  toggleGeofence: () => void; // Manual override for demo
  userLocation: { latitude: number; longitude: number } | null;
  distanceFromClassroom: number;
  locationError: string | null;
  isTrackingLocation: boolean;
  refreshLocation: () => Promise<void>;

  // Attendance
  attendanceSubmitted: boolean;
  submitAttendance: () => void;
  resetAttendance: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  // ─── Auth State ──────────────────────────────────────────────────
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('student');

  // ─── Location State ──────────────────────────────────────────────
  const [isInsideGeofence, setIsInsideGeofence] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [distanceFromClassroom, setDistanceFromClassroom] = useState(0);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isTrackingLocation, setIsTrackingLocation] = useState(false);

  // ─── Attendance State ────────────────────────────────────────────
  const [attendanceSubmitted, setAttendanceSubmitted] = useState(false);

  // ─── Calculate geofence status ───────────────────────────────────
  const updateGeofenceStatus = useCallback((lat: number, lon: number) => {
    setUserLocation({ latitude: lat, longitude: lon });
    const distance = getDistanceInMeters(
      lat, lon,
      CLASSROOM_LOCATION.latitude,
      CLASSROOM_LOCATION.longitude
    );
    setDistanceFromClassroom(distance);
    setIsInsideGeofence(distance <= GEOFENCE_RADIUS_METERS);
  }, []);

  // ─── Start GPS tracking ──────────────────────────────────────────
  const startLocationTracking = useCallback(async () => {
    try {
      setLocationError(null);

      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      if (foregroundStatus !== 'granted') {
        setLocationError('Location permission denied. Enable it in Settings.');
        return;
      }

      setIsTrackingLocation(true);

      // Get immediate position
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
      });
      updateGeofenceStatus(current.coords.latitude, current.coords.longitude);

      // Watch position changes
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          distanceInterval: 1,  // Update every 1 meter
          timeInterval: 5000,   // Or every 5 seconds
        },
        (location) => {
          updateGeofenceStatus(
            location.coords.latitude,
            location.coords.longitude
          );
        }
      );

      return subscription;
    } catch (error) {
      setLocationError('Failed to get location. Ensure GPS is enabled.');
      setIsTrackingLocation(false);
    }
  }, [updateGeofenceStatus]);

  // ─── Manual refresh ──────────────────────────────────────────────
  const refreshLocation = useCallback(async () => {
    try {
      setLocationError(null);
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
      });
      updateGeofenceStatus(position.coords.latitude, position.coords.longitude);
    } catch (error) {
      setLocationError('Could not refresh location.');
    }
  }, [updateGeofenceStatus]);

  // ─── Manual toggle (for demo/testing) ────────────────────────────
  const toggleGeofence = useCallback(() => {
    setIsInsideGeofence((prev) => !prev);
    if (!userLocation) {
      Alert.alert('Demo Mode', 'GPS not active. Using manual override.');
    }
  }, [userLocation]);

  // ─── Start tracking on mount ─────────────────────────────────────
  useEffect(() => {
    let subscription: Location.LocationSubscription | undefined;

    startLocationTracking().then((sub) => {
      subscription = sub;
    });

    return () => {
      if (subscription) subscription.remove();
    };
  }, [startLocationTracking]);

  // ─── Auth Actions ────────────────────────────────────────────────
  const login = useCallback((role: UserRole) => {
    setUserRole(role);
    setIsLoggedIn(true);
    setAttendanceSubmitted(false);
  }, []);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
  }, []);

  // ─── Attendance Actions ────────────────────────────────────────
  const submitAttendance = useCallback(() => {
    setAttendanceSubmitted(true);
  }, []);

  const resetAttendance = useCallback(() => {
    setAttendanceSubmitted(false);
  }, []);

  return (
    <AppContext.Provider
      value={{
        // Auth
        isLoggedIn,
        userRole,
        login,
        logout,

        // Location / Geofence
        isInsideGeofence,
        toggleGeofence,
        userLocation,
        distanceFromClassroom,
        locationError,
        isTrackingLocation,
        refreshLocation,

        // Attendance
        attendanceSubmitted,
        submitAttendance,
        resetAttendance,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}