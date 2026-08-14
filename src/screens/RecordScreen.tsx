import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2 } from 'lucide-react-native';
import { LevelSelector } from '@/components/LevelSelector';
import { useRecords } from '@/hooks/useRecords';
import { colors, getLevelMeta, radius, spacing } from '@/theme';
import { StressLevel } from '@/types';
import { todayISODate } from '@/utils/storage';

const formatDisplayDate = (isoDate: string): string => {
  const d = new Date(`${isoDate}T00:00:00`);
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${weekday}）`;
};

export const RecordScreen: React.FC = () => {
  const { records, saveRecord, loading } = useRecords();
  const today = useMemo(() => todayISODate(), []);
  const [level, setLevel] = useState<StressLevel | null>(null);
  const [memo, setMemo] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const existing = records.find((r) => r.date === today);
    if (existing) {
      setLevel(existing.level);
      setMemo(existing.memo ?? '');
    }
  }, [records, today]);

  const handleSave = async () => {
    if (!level) {
      Alert.alert('選んでください', '今日の気分に近いレベルをタップしてください。');
      return;
    }
    await saveRecord(today, level, memo.trim() || undefined);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const meta = level ? getLevelMeta(level) : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>今日のこころのきろく</Text>
          <Text style={styles.date}>{formatDisplayDate(today)}</Text>

          <View
            style={[
              styles.heroCard,
              { backgroundColor: meta ? meta.color : colors.surfaceSoft },
            ]}
          >
            <Text style={styles.heroEmoji}>{meta ? meta.emoji : '🙂'}</Text>
            <Text style={styles.heroText}>
              {meta ? `Lv.${meta.level} ${meta.label}` : '今の気分をタップして記録しよう'}
            </Text>
          </View>

          <Text style={styles.sectionLabel}>ストレス度を選ぶ</Text>
          <LevelSelector selected={level} onSelect={setLevel} />

          <Text style={styles.sectionLabel}>一言メモ（任意）</Text>
          <TextInput
            style={styles.memoInput}
            placeholder="今日あったこと、感じたことを自由に…"
            placeholderTextColor={colors.textMuted}
            value={memo}
            onChangeText={setMemo}
            multiline
            maxLength={200}
          />

          <Pressable
            style={({ pressed }) => [
              styles.saveButton,
              { opacity: pressed ? 0.85 : 1 },
            ]}
            onPress={handleSave}
          >
            {saved ? (
              <>
                <CheckCircle2 color="#fff" size={20} />
                <Text style={styles.saveButtonText}>保存しました</Text>
              </>
            ) : (
              <Text style={styles.saveButtonText}>記録する</Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  date: { fontSize: 14, color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.lg },
  heroCard: {
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  heroEmoji: { fontSize: 48, marginBottom: spacing.xs },
  heroText: { fontSize: 16, fontWeight: '700', color: colors.text },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  memoInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 90,
    fontSize: 15,
    color: colors.text,
    textAlignVertical: 'top',
    marginBottom: spacing.lg,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
