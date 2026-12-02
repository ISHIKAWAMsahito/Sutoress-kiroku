import React, { useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { StressRecord } from '@/types';
import { colors, getLevelMeta, spacing } from '@/theme';

interface Props {
  records: StressRecord[]; // 表示したい日数分、日付昇順
  days: number;
}

const CHART_HEIGHT = 160;
const MAX_LEVEL = 5;
const DEFAULT_WIDTH = 300;

export const StressBarChart: React.FC<Props> = ({ records, days }) => {
  const [containerWidth, setContainerWidth] = useState<number>(DEFAULT_WIDTH);

  const handleLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    if (width > 0) {
      setContainerWidth(width);
    }
  };

  // 直近N日分の日付配列を作る（データがない日は空バー）
  const today = new Date();
  const dateList: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dateList.push(`${y}-${m}-${day}`);
  }

  const recordMap = new Map(records.map((r) => [r.date, r]));

  // カード幅にぴったり収まるよう、スロット幅を動的に計算
  const chartWidth = containerWidth;
  const slotWidth = chartWidth / days;
  const barWidth = Math.max(4, Math.floor(slotWidth * 0.6));

  return (
    <View onLayout={handleLayout}>
      <Svg width={chartWidth} height={CHART_HEIGHT + 30}>
        {/* グリッドライン */}
        {[1, 2, 3, 4, 5].map((lv) => {
          const y = CHART_HEIGHT - (lv / MAX_LEVEL) * CHART_HEIGHT;
          return (
            <Line
              key={lv}
              x1={0}
              y1={y}
              x2={chartWidth}
              y2={y}
              stroke={colors.border}
              strokeWidth={1}
            />
          );
        })}
        {dateList.map((date, idx) => {
          const record = recordMap.get(date);
          const x = idx * slotWidth + (slotWidth - barWidth) / 2;
          if (!record) {
            return (
              <Rect
                key={date}
                x={x}
                y={CHART_HEIGHT - 4}
                width={barWidth}
                height={4}
                rx={2}
                fill={colors.border}
              />
            );
          }
          const meta = getLevelMeta(record.level);
          const barHeight = (record.level / MAX_LEVEL) * CHART_HEIGHT;
          return (
            <Rect
              key={date}
              x={x}
              y={CHART_HEIGHT - barHeight}
              width={barWidth}
              height={Math.max(barHeight, 4)}
              rx={4}
              fill={meta.darkColor}
            />
          );
        })}
      </Svg>
      <View style={styles.axisLabels}>
        <Text style={styles.axisText}>{formatShort(dateList[0])}</Text>
        <Text style={styles.axisText}>{formatShort(dateList[dateList.length - 1])}</Text>
      </View>
    </View>
  );
};

function formatShort(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

const styles = StyleSheet.create({
  axisLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  axisText: { fontSize: 11, color: colors.textMuted },
});