import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StressRecord } from '@/types';
import { STRESS_LEVELS, colors, radius, spacing } from '@/theme';

interface Props {
  records: StressRecord[];
}

export const LevelDistribution: React.FC<Props> = ({ records }) => {
  const total = records.length || 1;
  const counts = STRESS_LEVELS.map((meta) => ({
    meta,
    count: records.filter((r) => r.level === meta.level).length,
  }));

  return (
    <View style={styles.container}>
      {counts.map(({ meta, count }) => {
        const pct = count / total;
        return (
          <View key={meta.level} style={styles.rowWrap}>
            <Text style={styles.emoji}>{meta.emoji}</Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  { width: `${Math.max(pct * 100, count > 0 ? 4 : 0)}%`, backgroundColor: meta.darkColor },
                ]}
              />
            </View>
            <Text style={styles.count}>{count}</Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  rowWrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  emoji: { fontSize: 18, width: 26 },
  barTrack: {
    flex: 1,
    height: 14,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSoft,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: radius.full },
  count: { width: 24, textAlign: 'right', fontSize: 12, color: colors.textMuted },
});
