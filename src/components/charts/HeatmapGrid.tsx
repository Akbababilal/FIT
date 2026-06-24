import React, { memo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

// 0=yok, 1–5=yoğunluk
const COLORS = ['#F0F0F0', '#DDDDDD', '#AAAAAA', '#666666', '#333333', '#111111'];
const DAY_LABELS = ['Pzt', '', 'Çar', '', 'Cum', '', 'Paz'];

type Cell = { intensity: number; date: string; minutes: number };

type Props = {
  // data[col][row] — col=hafta (0=en eski), row=gün (0=Pzt)
  data: Cell[][];
  cellSize?: number;
};

const HeatmapGrid = memo(function HeatmapGrid({ data, cellSize = 14 }: Props) {
  const [tooltip, setTooltip] = useState<{ date: string; minutes: number } | null>(null);

  if (data.length === 0) return null;

  const gap = 3;
  const leftPad = 28;
  const weeks = data.length;   // 7
  const days = data[0].length; // 7

  const totalW = leftPad + weeks * (cellSize + gap) - gap;
  const totalH = days * (cellSize + gap) - gap + 20;

  return (
    <View>
      <Svg width={totalW} height={totalH}>
        {/* Gün etiketleri */}
        {DAY_LABELS.map((label, d) => (
          <SvgText
            key={d}
            x={leftPad - 4}
            y={d * (cellSize + gap) + cellSize / 2 + 4}
            textAnchor="end"
            fontSize={9}
            fill="#999999"
          >
            {label}
          </SvgText>
        ))}

        {/* Hücreler */}
        {data.map((week, w) =>
          week.map((cell, d) => (
            <Rect
              key={`${w}-${d}`}
              x={leftPad + w * (cellSize + gap)}
              y={d * (cellSize + gap)}
              width={cellSize}
              height={cellSize}
              rx={2}
              fill={COLORS[cell.intensity]}
              onPress={() =>
                setTooltip(
                  tooltip?.date === cell.date ? null : { date: cell.date, minutes: cell.minutes }
                )
              }
            />
          ))
        )}

        {/* Hafta etiketleri — her 2 haftada bir göster */}
        {data.map((_, w) =>
          w % 2 === 0 ? (
            <SvgText
              key={w}
              x={leftPad + w * (cellSize + gap) + cellSize / 2}
              y={totalH - 2}
              textAnchor="middle"
              fontSize={8}
              fill="#BBBBBB"
            >
              {w === weeks - 1 ? 'Bu haf' : `${weeks - 1 - w} haf`}
            </SvgText>
          ) : null
        )}
      </Svg>

      {/* Tooltip */}
      {tooltip && (
        <Text style={styles.tooltip}>
          {tooltip.date} — {tooltip.minutes > 0 ? `${tooltip.minutes} dk` : 'Çalışma yok'}
        </Text>
      )}

      {/* Renk skalası */}
      <View style={styles.legend}>
        <Text style={styles.legendLabel}>Az</Text>
        {COLORS.map((c, i) => (
          <View key={i} style={[styles.legendCell, { backgroundColor: c }]} />
        ))}
        <Text style={styles.legendLabel}>Çok</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  tooltip: {
    fontSize: 11,
    color: '#666666',
    marginTop: 6,
    textAlign: 'center',
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 8,
  },
  legendLabel: {
    fontSize: 9,
    color: '#AAAAAA',
    marginHorizontal: 2,
  },
  legendCell: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
});

export default HeatmapGrid;
