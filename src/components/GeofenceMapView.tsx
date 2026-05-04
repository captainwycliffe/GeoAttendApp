import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet, LayoutChangeEvent, Text } from 'react-native';
import Svg, { Rect, Circle, G, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme';

interface Props {
  isInside: boolean;
  height?: number;
  userLocation?: { latitude: number; longitude: number } | null; // ✅ ADD THIS
}

// ─── JKUAT New Science Complex Coordinates ─────────────────────────────
export const GEOFENCE_CENTER = {
  latitude: -1.0987572,
  longitude: 37.0131945,
};

const SVG_W = 320;
const SVG_H = 192;
const CENTER_X = 155;
const CENTER_Y = 120;
const FENCE_RADIUS = 65;

const INSIDE_DOT = { x: 158, y: 115 };
const OUTSIDE_DOT = { x: 228, y: 75 };

// ✅ UPDATE THIS: Destructure userLocation from props
export default function GeofenceMapView({ isInside, height = 192, userLocation }: Props) {
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const [containerWidth, setContainerWidth] = useState(SVG_W);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1100, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const dot = isInside ? INSIDE_DOT : OUTSIDE_DOT;
  const scale = containerWidth / SVG_W;

  const pulseScale = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 2.4] });
  const pulseOpacity = pulseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.7, 0.3, 0] });

  const dotColor = isInside ? colors.primary : colors.error;
  const fenceColor = isInside ? colors.primary : colors.error;
  const fillColor = isInside ? 'rgba(0,63,152,0.07)' : 'rgba(186,26,26,0.07)';

  const dotPixelX = dot.x * scale;
  const dotPixelY = dot.y * scale * (height / SVG_H);

  const onLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={[styles.container, { height }]} onLayout={onLayout}>
      {/* ✅ UPDATE THIS: Show real user coordinates when available */}
      <View style={styles.locationLabel} pointerEvents="none">
        <Text style={styles.locationText}>JKUAT New Science Complex</Text>
        <Text style={styles.coordText}>
          {userLocation 
            ? `${userLocation.latitude.toFixed(6)}, ${userLocation.longitude.toFixed(6)}`
            : `${GEOFENCE_CENTER.latitude.toFixed(6)}, ${GEOFENCE_CENTER.longitude.toFixed(6)}`
          }
        </Text>
        {userLocation && (
          <Text style={[styles.coordText, { color: isInside ? colors.secondary : colors.error, marginTop: 2 }]}>
            {isInside ? '● Inside Zone' : '● Outside Zone'}
          </Text>
        )}
      </View>

      <Svg width="100%" height="100%" viewBox={`0 0 ${SVG_W} ${SVG_H}`}>
        {/* ... rest of SVG stays exactly the same ... */}
        <Rect x={0} y={0} width={SVG_W} height={SVG_H} fill="#e8eaed" />
        <Rect x={0} y={82} width={SVG_W} height={13} fill="#f8f8f8" />
        <Rect x={138} y={0} width={13} height={SVG_H} fill="#f8f8f8" />
        <Rect x={0} y={155} width={SVG_W} height={9} fill="#f0f0f0" />
        <Rect x={58} y={0} width={9} height={SVG_H} fill="#f0f0f0" />
        <Rect x={250} y={0} width={9} height={SVG_H} fill="#f0f0f0" />
        <Rect x={8} y={8} width={45} height={32} rx={3} fill="#c8cdd6" />
        <Rect x={8} y={50} width={45} height={26} rx={3} fill="#d1d8e0" />
        <Rect x={163} y={8} width={78} height={42} rx={3} fill="#c8cdd6" />
        <Rect x={163} y={58} width={36} height={18} rx={3} fill="#d1d8e0" />
        <Rect x={205} y={58} width={36} height={18} rx={3} fill="#c8cdd6" />
        <Rect x={8} y={103} width={45} height={42} rx={3} fill="#c8cdd6" />
        <Rect x={163} y={103} width={78} height={42} rx={3} fill="#d1d8e0" />
        <Rect x={8} y={165} width={45} height={22} rx={3} fill="#d1d8e0" />
        <Rect x={163} y={165} width={78} height={22} rx={3} fill="#c8cdd6" />
        <Rect x={267} y={8} width={45} height={68} rx={3} fill="#c8cdd6" />
        <Rect x={267} y={103} width={45} height={84} rx={3} fill="#d1d8e0" />
        <Rect x={73} y={8} width={58} height={68} rx={8} fill="#d1fae5" opacity={0.7} />
        <Rect x={73} y={103} width={58} height={68} rx={8} fill="#d1fae5" opacity={0.5} />
        <Circle cx={CENTER_X} cy={CENTER_Y} r={FENCE_RADIUS} fill={fillColor} stroke={fenceColor} strokeWidth={2} strokeDasharray="8,4" />
        <SvgText x={CENTER_X} y={CENTER_Y - FENCE_RADIUS - 8} textAnchor="middle" fontSize="10" fontFamily="Inter_600SemiBold" fill={colors.onSurfaceVariant}>
          Classroom Zone
        </SvgText>
        <Circle cx={dot.x} cy={dot.y} r={6} fill={dotColor} stroke="white" strokeWidth={2.5} />
      </Svg>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.pulse,
          {
            left: dotPixelX - 12,
            top: dotPixelY - 12,
            borderColor: dotColor,
            transform: [{ scale: pulseScale }],
            opacity: pulseOpacity,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    overflow: 'hidden',
  },
  locationLabel: {
    position: 'absolute',
    top: 8,
    left: 10,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  locationText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: colors.onBackground,
  },
  coordText: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    color: colors.onSurfaceVariant,
    marginTop: 1,
  },
  pulse: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
  },
});