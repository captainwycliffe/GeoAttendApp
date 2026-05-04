import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '../theme';

interface Props {
  percentage: number;
  size?: number;
}

export default function CircularProgress({ percentage, size = 96 }: Props) {
  // Circle path circumference is 100 units (matching the HTML design)
  const dash = percentage;
  const gap = 100 - percentage;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 36 36" style={{ transform: [{ rotate: '-90deg' }] }}>
        {/* Track */}
        <Path
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          fill="none"
          stroke={colors.outlineVariant}
          strokeWidth="3"
          strokeDasharray="100,100"
        />
        {/* Progress */}
        <Path
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          fill="none"
          stroke={colors.primary}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${dash},${gap}`}
        />
      </Svg>
      <View style={{ position: 'absolute' }}>
        <MaterialIcons name="verified-user" size={size * 0.32} color={colors.primary} />
      </View>
    </View>
  );
}
