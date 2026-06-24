import React, { memo } from 'react';
import Svg, { Polyline, Circle, Text as SvgText, Line } from 'react-native-svg';

export type LineData = {
  label: string;
  value: number;
};

type Props = {
  data: LineData[];
  width: number;
  height?: number;
  showDots?: boolean;
  showGrid?: boolean;
};

const LABEL_H = 18;
const PAD_X = 12;
const PAD_TOP = 10;

const LineChart = memo(function LineChart({
  data,
  width,
  height = 110,
  showDots = true,
  showGrid = true,
}: Props) {
  if (data.length === 0) return null;

  const chartH = height - LABEL_H - PAD_TOP;
  const minVal = Math.min(...data.map((d) => d.value));
  const maxVal = Math.max(...data.map((d) => d.value), minVal + 1);
  const range = maxVal - minVal || 1;

  const toX = (i: number) =>
    data.length === 1
      ? width / 2
      : PAD_X + (i / (data.length - 1)) * (width - 2 * PAD_X);

  const toY = (val: number) =>
    PAD_TOP + chartH - ((val - minVal) / range) * chartH * 0.85 - chartH * 0.05;

  const points = data.map((d, i) => `${toX(i)},${toY(d.value)}`).join(' ');

  const gridLines = 3;

  return (
    <Svg width={width} height={height}>
      {/* Grid */}
      {showGrid &&
        Array.from({ length: gridLines }).map((_, i) => {
          const val = minVal + (range / (gridLines - 1)) * i;
          const y = toY(val);
          return (
            <Line
              key={i}
              x1={0}
              y1={y}
              x2={width}
              y2={y}
              stroke="#f0f0f0"
              strokeWidth={1}
              strokeDasharray="4,3"
            />
          );
        })}

      {/* Çizgi */}
      {data.length > 1 && (
        <Polyline
          points={points}
          fill="none"
          stroke="#111111"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}

      {/* Noktalar ve etiketler */}
      {data.map((d, i) => {
        const cx = toX(i);
        const cy = toY(d.value);
        const isLast = i === data.length - 1;
        return (
          <React.Fragment key={i}>
            {showDots && (
              <Circle cx={cx} cy={cy} r={isLast ? 5 : 4} fill="#111111" />
            )}
            {showDots && (
              <Circle cx={cx} cy={cy} r={isLast ? 3 : 2} fill="#ffffff" />
            )}
            <SvgText
              x={cx}
              y={height - 2}
              textAnchor="middle"
              fontSize={10}
              fill="#999999"
            >
              {d.label}
            </SvgText>
            {isLast && (
              <SvgText
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fontSize={10}
                fontWeight="700"
                fill="#111111"
              >
                {d.value % 1 === 0 ? d.value : d.value.toFixed(2)}
              </SvgText>
            )}
          </React.Fragment>
        );
      })}
    </Svg>
  );
});

export default LineChart;
