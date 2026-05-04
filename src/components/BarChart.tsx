import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme';

interface Bar {
  month: string;
  percentage: number;
}

interface Props {
  data: Bar[];
  height?: number;
}

export default function BarChart({ data, height = 160 }: Props) {
  const max = Math.max(...data.map((d) => d.percentage));

  return (
    <View style={[styles.container, { height }]}>
      {data.map((bar, i) => {
        const barHeight = (bar.percentage / max) * (height - 28);
        const opacity = 0.4 + (bar.percentage / max) * 0.6;
        const isHighest = bar.percentage === max;

        return (
          <View key={bar.month} style={styles.barGroup}>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.bar,
                  {
                    height: barHeight,
                    backgroundColor: colors.primaryContainer,
                    opacity,
                  },
                ]}
              />
            </View>
            <Text style={[styles.label, isHighest && styles.labelHighlight]}>
              {bar.month}
            </Text>
            {isHighest && (
              <Text style={styles.value}>{bar.percentage}%</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingBottom: 4,
  },
  barGroup: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barTrack: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  label: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: colors.outline,
  },
  labelHighlight: {
    color: colors.onBackground,
    fontFamily: 'Inter_700Bold',
  },
  value: {
    position: 'absolute',
    top: -18,
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
});
