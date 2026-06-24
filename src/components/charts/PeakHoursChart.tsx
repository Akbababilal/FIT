import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

type HourStat = { hour: number; minutes: number };

type Props = {
  data: HourStat[];
  width: number;
  height?: number;
};

const PeakHoursChart = memo(function PeakHoursChart({ data, width, height = 80 }: Props) {
  const maxMin = Math.max(...data.map((d) => d.minutes), 1);
  const peakHour = data.reduce((best, d) => (d.minutes > best.minutes ? d : best), data[0]);

  const LABEL_H = 14;
  const chartH = height - LABEL_H;
  const slotW = width / data.length;
  const barW = Math.max(3, slotW * 0.65);

  return (
    <View>
      <Svg width={width} height={height}>
        {data.map((d, i) => {
          const barH = Math.max(d.minutes > 0 ? 3 : 0, (d.minutes / maxMin) * chartH * 0.9);
          const x = i * slotW + (slotW - barW) / 2;
          const isPeak = d.hour === peakHour.hour && peakHour.minutes > 0;
          const fill = isPeak ? '#111111' : '#DDDDDD';

          return (
            <React.Fragment key={d.hour}>
              <Rect
                x={x}
                y={chartH - barH}
                width={barW}
                height={barH}
                fill={fill}
                rx={2}
              />
              {/* Sadece 3 saatte bir saat etiketi göster */}
              {d.hour % 3 === 0 && (
                <SvgText
                  x={x + barW / 2}
                  y={height - 1}
                  textAnchor="middle"
                  fontSize={8}
                  fill="#AAAAAA"
                >
                  {String(d.hour).padStart(2, '0')}
                </SvgText>
              )}
            </React.Fragment>
          );
        })}
      </Svg>

      {peakHour.minutes > 0 && (
        <Text style={styles.peakLabel}>
          En verimlin: {String(peakHour.hour).padStart(2, '0')}:00 – {String(peakHour.hour + 1).padStart(2, '0')}:00
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  peakLabel: {
    fontSize: 11,
    color: '#666666',
    textAlign: 'center',
    marginTop: 6,
  },
});

export default PeakHoursChart;
