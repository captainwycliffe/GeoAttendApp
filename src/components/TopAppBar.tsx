import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

interface Props {
  title?: string;
  showNotification?: boolean;
  onNotificationPress?: () => void;
  onAvatarPress?: () => void;
  notificationBadge?: boolean;
  rightElement?: React.ReactNode;
}

export default function TopAppBar({
  title = 'GeoAttend',
  showNotification = true,
  onNotificationPress,
  onAvatarPress,
  notificationBadge = false,
  rightElement,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.inner}>
        <TouchableOpacity
          style={styles.left}
          onPress={onAvatarPress}
          activeOpacity={onAvatarPress ? 0.7 : 1}
          disabled={!onAvatarPress}
        >
          <View style={styles.avatar}>
            <MaterialIcons name="person" size={22} color={colors.primary} />
          </View>
          <Text style={styles.title}>{title}</Text>
        </TouchableOpacity>

        <View style={styles.right}>
          {rightElement}
          {showNotification && (
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={onNotificationPress}
              activeOpacity={0.7}
            >
              <MaterialIcons name="notifications" size={24} color={colors.primary} />
              {notificationBadge && <View style={styles.badge} />}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#FBFCFF',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 50,
  },
  inner: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primaryFixed,
    overflow: 'hidden',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Lexend_800ExtraBold',
    color: '#1d4ed8',
    letterSpacing: -0.5,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.error,
    borderWidth: 1.5,
    borderColor: '#FBFCFF',
  },
});
