import React, { useMemo, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useRecords } from '@/hooks/useRecords';
import { StressBarChart } from '@/components/StressBarChart';
import { LevelDistribution } from '@/components/LevelDistribution';
import { colors, getLevelMeta, radius, spacing } from '@/theme';

type RangeOption = 7 | 30;

const getLocalDateString = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const StatsScreen: React.FC<{ userId?: string }> = ({ userId = 'default' }) => {
  const { t } = useTranslation();
  const { records, loading, refreshRecords } = useRecords(userId);
  const [range, setRange] = useState<RangeOption>(7);

  // 画面にフォーカスが当たるたびに最新データを再取得
  useFocusEffect(
    useCallback(() => {
      refreshRecords();
    }, [refreshRecords])
  );

  const rangedRecords = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - (range - 1));
    const cutoffStr = getLocalDateString(cutoff);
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
        <Text style={styles.title}>{t('report.title')}</Text>
        <Text style={styles.subtitle}>{t('report.subtitle')}</Text>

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
                {t(r === 7 ? 'report.range7' : 'report.range30')}
              </Text>
            </Pressable>
          ))}
        </View>

        {!loading && records.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>{t('report.empty')}</Text>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{t('report.trendTitle')}</Text>
              <StressBarChart records={rangedRecords} days={range} />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>{t('report.avgLabel')}</Text>
              {average && averageMeta ? (
                <View style={styles.avgRow}>
                  <Text style={styles.avgEmoji}>{averageMeta.emoji}</Text>
                  <View>
                    <Text style={[styles.avgValue, { color: averageMeta.darkColor }]}>
                      {t('report.avgValue', { value: average.toFixed(1) })}
                    </Text>
                    <Text style={styles.avgLabel}>
                      {t('report.avgMeta', { range, count: rangedRecords.length })}
                    </Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.emptyText}>{t('report.noPeriodData')}</Text>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>{t('report.summaryTitle')}</Text>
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