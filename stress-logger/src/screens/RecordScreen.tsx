import React, { useEffect, useCallback, useState } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { LevelSelector } from '@/components/LevelSelector';
import { useRecords } from '@/hooks/useRecords';
import { colors, getLevelMeta, radius, spacing } from '@/theme';
import { StressLevel } from '@/types';
import { todayISODate } from '@/utils/storage';

const getLocalDateString = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (isoDate: string, language?: string): string => {
  const d = new Date(`${isoDate}T00:00:00`);
  const isJa = (language || 'ja').toLowerCase().startsWith('ja');
  return d.toLocaleDateString(isJa ? 'ja-JP' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });
};

export const RecordScreen: React.FC<{ userId?: string }> = ({ userId = 'default' }) => {
  const { t, i18n } = useTranslation();
  const { records, saveRecord, refreshRecords, loading } = useRecords(userId);

  const [selectedDate, setSelectedDate] = useState<string>(todayISODate());
  const [level, setLevel] = useState<StressLevel | null>(null);
  const [memo, setMemo] = useState('');
  const [saved, setSaved] = useState(false);

  // 画面にフォーカスが当たるたびに最新データを再取得
  useFocusEffect(
    useCallback(() => {
      refreshRecords();
    }, [refreshRecords])
  );

  const isJa = (i18n.language || 'ja').toLowerCase().startsWith('ja');

  const toggleLanguage = () => {
    const nextLang = isJa ? 'en' : 'ja';
    i18n.changeLanguage(nextLang);
  };

  useEffect(() => {
    const existing = records.find((r) => r.date === selectedDate);
    if (existing) {
      setLevel(existing.level);
      setMemo(existing.memo ?? '');
    } else {
      setLevel(null);
      setMemo('');
    }
  }, [records, selectedDate]);

  const handleSave = async () => {
    if (!level) {
      Alert.alert('Error', t('record.errorSelect'));
      return;
    }
    await saveRecord(selectedDate, level, memo.trim() || undefined);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const changeDate = (days: number) => {
    const d = new Date(`${selectedDate}T00:00:00`);
    d.setDate(d.getDate() + days);
    setSelectedDate(getLocalDateString(d));
  };

  const meta = level ? getLevelMeta(level) : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 80}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headerTopRow}>
            <Text style={styles.title}>{t('record.title')}</Text>
            <Pressable onPress={toggleLanguage} style={styles.langToggleBtn}>
              <Ionicons name="language" size={14} color={colors.textMuted} />
              <Text style={styles.langToggleText}>
                {isJa ? 'English' : '日本語'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.dateSelector}>
            <Pressable onPress={() => changeDate(-1)} style={styles.dateBtn}>
              <ChevronLeft color={colors.text} size={24} />
            </Pressable>
            <Text style={styles.date}>{formatDisplayDate(selectedDate, i18n.language || 'ja')}</Text>
            <Pressable onPress={() => changeDate(1)} style={styles.dateBtn}>
              <ChevronRight color={colors.text} size={24} />
            </Pressable>
          </View>

          <View
            style={[
              styles.heroCard,
              { backgroundColor: meta ? meta.color : colors.surfaceSoft },
            ]}
          >
            <Text style={styles.heroEmoji}>{meta ? meta.emoji : '🙂'}</Text>
            <Text style={styles.heroText}>
              {meta
                ? `Lv.${meta.level} ${t(`levels.${meta.level}.label`)}`
                : t('record.subtitle')}
            </Text>
          </View>

          <Text style={styles.sectionLabel}>{t('record.subtitle')}</Text>
          <LevelSelector selected={level} onSelect={setLevel} />

          <Text style={styles.sectionLabel}>{t('record.memoLabel')}</Text>
          <TextInput
            style={styles.memoInput}
            placeholder={t('record.memoPlaceholder')}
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
                <Text style={styles.saveButtonText}>{t('record.savedToast')}</Text>
              </>
            ) : (
              <Text style={styles.saveButtonText}>{t('record.saveButton')}</Text>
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
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  langToggleBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceSoft, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full, gap: 6 },
  langToggleText: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.md,
  },
  dateBtn: {
    padding: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  date: { fontSize: 16, fontWeight: '600', color: colors.text },
  heroCard: { borderRadius: radius.lg, paddingVertical: spacing.lg, alignItems: 'center', marginBottom: spacing.lg },
  heroEmoji: { fontSize: 48, marginBottom: spacing.xs },
  heroText: { fontSize: 16, fontWeight: '700', color: colors.text },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: colors.textMuted, marginBottom: spacing.sm, marginTop: spacing.sm },
  memoInput: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, minHeight: 90, fontSize: 15, color: colors.text, textAlignVertical: 'top', marginBottom: spacing.lg },
  saveButton: { backgroundColor: colors.primary, borderRadius: radius.full, paddingVertical: spacing.md, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.sm },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});