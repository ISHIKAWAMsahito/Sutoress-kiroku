import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRecords } from '@/hooks/useRecords';
import { StressBarChart } from '@/components/StressBarChart';
import { LevelDistribution } from '@/components/LevelDistribution';
import { colors, getLevelMeta, radius, spacing } from '@/theme';

type RangeOption = 7 | 30;

export const StatsScreen: React.FC = () => {
  const { records, loading } = useRecords();
  const [range, setRange] = useState<RangeOption>(7);

  const rangedRecords = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - (range - 1));
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    return records.filter((r) => r.date >= cutoffStr);
  }, [records, range]);

  const average = useMemo(() => {
    if (rangedRecords.length === 0) return null;
    const sum = rangedRecords.reduce((acc, r) => acc + r.level, 0);
    return sum / rangedRecords.length;
  }, [rangedRecords]);

  const averageMeta = average ? getLevelMeta(Math.round(average)) : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>ふりかえり</Text>
        <Text style={styles.subtitle}>記録の推移と傾向を見てみましょう</Text>

        <View style={styles.rangeToggle}>
          {[7, 30].map((r) => (
            <Pressable
              key={r}
              onPress={() => setRange(r as RangeOption)}
              style={[
                styles.rangeButton,
                range === r && styles.rangeButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.rangeButtonText,
                  range === r && styles.rangeButtonTextActive,
                ]}
              >
                直近{r}日
              </Text>
            </Pressable>
          ))}
        </View>

        {!loading && records.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              データがまだありません。{'\n'}記録が増えるとここにグラフが表示されます。
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>ストレス度の推移</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <StressBarChart records={rangedRecords} days={range} />
              </ScrollView>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>平均ストレス度</Text>
              {average && averageMeta ? (
                <View style={styles.avgRow}>
                  <Text style={styles.avgEmoji}>{averageMeta.emoji}</Text>
                  <View>
                    <Text style={[styles.avgValue, { color: averageMeta.darkColor }]}>
                      {average.toFixed(1)} / 5.0
                    </Text>
                    <Text style={styles.avgLabel}>
                      直近{range}日間・{rangedRecords.length}件の記録
                    </Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.emptyText}>この期間の記録がありません</Text>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>レベル別の内訳</Text>
              <LevelDistribution records={rangedRecords} />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 2, marginBottom: spacing.md },
  rangeToggle: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.full,
    padding: 4,
    marginBottom: spacing.lg,
  },
  rangeButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    alignItems: 'center',
  },
  rangeButtonActive: { backgroundColor: colors.primary },
  rangeButtonText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  rangeButtonTextActive: { color: '#fff' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  avgRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avgEmoji: { fontSize: 40 },
  avgValue: { fontSize: 20, fontWeight: '800' },
  avgLabel: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  empty: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyText: { textAlign: 'center', color: colors.textMuted, fontSize: 14, lineHeight: 22 },
});
