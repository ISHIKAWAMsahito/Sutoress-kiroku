import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Trash2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useRecords } from '@/hooks/useRecords';
import { colors, getLevelMeta, radius, spacing } from '@/theme';
import { StressRecord } from '@/types';

const formatDisplayDate = (isoDate: string): string => {
  const d = new Date(`${isoDate}T00:00:00`);
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
  return `${d.getMonth() + 1}/${d.getDate()}（${weekday}）`;
};

const RecordRow: React.FC<{ record: StressRecord; onDelete: () => void }> = ({
  record,
  onDelete,
}) => {
  const { t } = useTranslation();
  const meta = getLevelMeta(record.level);

  const confirmDelete = () => {
    Alert.alert('削除しますか？', `${formatDisplayDate(record.date)}の記録を削除します。`, [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: onDelete },
    ]);
  };

  return (
    <View style={[styles.row, { backgroundColor: meta.color }]}>
      <Text style={styles.rowEmoji}>{meta.emoji}</Text>
      <View style={styles.rowBody}>
        <Text style={[styles.rowLevel, { color: meta.darkColor }]}>
          {formatDisplayDate(record.date)} ・ Lv.{meta.level} {t(`levels.${meta.level}.label`)}
        </Text>
        {!!record.memo && <Text style={styles.rowMemo}>{record.memo}</Text>}
      </View>
      <Pressable hitSlop={10} onPress={confirmDelete} style={styles.deleteBtn}>
        <Trash2 size={18} color={meta.darkColor} />
      </Pressable>
    </View>
  );
};

export const HistoryScreen: React.FC = () => {
  const { records, removeRecord, loading } = useRecords();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>記録一覧</Text>
        <Text style={styles.subtitle}>{records.length}件の記録</Text>
      </View>
      {!loading && records.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>まだ記録がありません。{'\n'}「記録する」タブから今日の気分を記録してみましょう。</Text>
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <RecordRow record={item} onDelete={() => removeRecord(item.id)} />
          )}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  listContent: { padding: spacing.lg, paddingTop: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  rowEmoji: { fontSize: 28 },
  rowBody: { flex: 1 },
  rowLevel: { fontSize: 14, fontWeight: '700' },
  rowMemo: { fontSize: 13, color: colors.text, marginTop: 4, opacity: 0.8 },
  deleteBtn: { padding: spacing.xs },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyText: { textAlign: 'center', color: colors.textMuted, fontSize: 14, lineHeight: 22 },
});
