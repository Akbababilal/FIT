import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Props = {
  label: string;
  percent: number;   // 0-100
  value: string;     // Gösterilecek metin ("45 dk", "%67"...)
  barColor: string;
};

const HorizontalBar = memo(function HorizontalBar({ label, percent, value, barColor }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
      <View style={styles.trackWrapper}>
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${Math.min(100, Math.max(0, percent))}%`, backgroundColor: barColor },
            ]}
          />
        </View>
      </View>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 12,
    color: '#444444',
    width: 90,
  },
  trackWrapper: {
    flex: 1,
    marginHorizontal: 8,
  },
  track: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: 4,
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111111',
    width: 40,
    textAlign: 'right',
  },
});

export default HorizontalBar;
