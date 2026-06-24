import React, { memo } from 'react';
import Svg, { Rect, Text as SvgText, Line } from 'react-native-svg';

export type BarData = {
  label: string;
  value: number;
  highlighted?: boolean;
};

type Props = {
  data: BarData[];
  width: number;
  height?: number;
  barColor?: string;
  showValues?: boolean;
  showGrid?: boolean;
};

const LABEL_HEIGHT = 18;
const VALUE_HEIGHT = 14;
const TOP_PAD = 4;

const BarChart = memo(function BarChart({
  data,
  width,
  height = 100,
  barColor = '#111111',
  showValues = true,
  showGrid = true,
}: Props) {
  if (data.length === 0) return null;

  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const chartH = height - LABEL_HEIGHT - (showValues ? VALUE_HEIGHT : 0) - TOP_PAD;
  const slotW = width / data.length;
  const barW = Math.max(4, slotW * 0.55);
  const gridValues = [0, maxVal * 0.5, maxVal].map(Math.round);

  return (
    <Svg width={width} height={height}>
      {/* Grid çizgiler */}
      {showGrid &&
        gridValues.map((v, i) => {
          const y = TOP_PAD + chartH - (v / maxVal) * chartH;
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

      {data.map((d, i) => {
        const barH = Math.max(2, (d.value / maxVal) * chartH);
        const x = i * slotW + (slotW - barW) / 2;
        const y = TOP_PAD + chartH - barH;
        const fill = d.highlighted ? barColor : '#DDDDDD';
        const textY = TOP_PAD + chartH + LABEL_HEIGHT - 2;
        const valY = y - 3;

        return (
          <React.Fragment key={i}>
            <Rect x={x} y={y} width={barW} height={barH} fill={fill} rx={3} />
            {showValues && d.value > 0 && (
              <SvgText
                x={x + barW / 2}
                y={valY}
                textAnchor="middle"
                fontSize={9}
                fill="#888888"
              >
                {d.value % 1 === 0 ? d.value : d.value.toFixed(1)}
              </SvgText>
            )}
            <SvgText
              x={x + barW / 2}
              y={textY}
              textAnchor="middle"
              fontSize={10}
              fill="#999999"
            >
              {d.label}
            </SvgText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
});

export default BarChart;
