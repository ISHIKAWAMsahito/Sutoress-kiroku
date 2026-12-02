import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { LevelSelector } from '@/components/LevelSelector';
import { useRecords } from '@/hooks/useRecords';
import { colors, getLevelMeta, radius, spacing } from '@/theme';
import { StressLevel } from '@/types';

export const CalendarScreen: React.FC<{ userId?: string }> = ({ userId = 'default' }) => {
  const { t, i18n } = useTranslation();
  const { records, saveRecord, refreshRecords } = useRecords(userId);

  // 画面にフォーカスが当たるたびに最新データを再取得
  useFocusEffect(
    useCallback(() => {
      refreshRecords();
    }, [refreshRecords])
  );

  // 表示中の年月（デフォルト: 現在年月）
  const [currentYear, setCurrentYear] = useState<number>(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(() => new Date().getMonth() + 1);

  const isJa = (i18n.language || 'ja').toLowerCase().startsWith('ja');
  const weekdays = t('calendar.weekdays', { returnObjects: true }) as string[];
  const monthName = new Date(currentYear, currentMonth - 1, 1).toLocaleDateString(
    isJa ? 'ja-JP' : 'en-US',
    { month: 'long' }
  );

  // 選択中の日付（YYYY-MM-DD）
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  // 編集モーダル用の状態
  const [isEditing, setIsEditing] = useState(false);
  const [editLevel, setEditLevel] = useState<StressLevel | null>(null);
  const [editMemo, setEditMemo] = useState('');

  // 年月の切り替え
  const changeMonth = (diff: number) => {
    let newMonth = currentMonth + diff;
    let newYear = currentYear;
    if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    }
    setCurrentYear(newYear);
    setCurrentMonth(newMonth);
  };

  // カレンダーの日付グリッド配列を生成
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth - 1, 1).getDay();
    const lastDate = new Date(currentYear, currentMonth, 0).getDate();

    const days: ({ dateString: string; dayNumber: number } | null)[] = [];

    // 月初め前の空白
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    // 月の日付
    for (let d = 1; d <= lastDate; d++) {
      const dateString = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ dateString, dayNumber: d });
    }
    return days;
  }, [currentYear, currentMonth]);

  // 選択中の日付の記録を取得
  const selectedRecord = records.find((r) => r.date === selectedDate);
  const selectedMeta = selectedRecord ? getLevelMeta(selectedRecord.level) : null;

  // 編集モーダルを開く
  const handleOpenEdit = () => {
    if (selectedRecord) {
      setEditLevel(selectedRecord.level);
      setEditMemo(selectedRecord.memo ?? '');
    } else {
      setEditLevel(null);
      setEditMemo('');
    }
    setIsEditing(true);
  };

  // 記録の保存処理
  const handleSave = async () => {
    if (!editLevel) {
      Alert.alert(t('record.errorTitle'), t('record.errorSelect'));
      return;
    }
    await saveRecord(selectedDate, editLevel, editMemo.trim() || undefined);
    setIsEditing(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 年月ヘッダー */}
        <View style={styles.header}>
          <View>
            <Text style={styles.monthTitle}>
              {t('calendar.monthTitle', {
                year: currentYear,
                month: currentMonth,
                monthName,
              })}
            </Text>
            <Text style={styles.subtitle}>{t('calendar.subtitle')}</Text>
          </View>
          <View style={styles.navControls}>
            <Pressable onPress={() => changeMonth(-1)} style={styles.navBtn}>
              <ChevronLeft size={20} color={colors.text} />
            </Pressable>
            <Pressable onPress={() => changeMonth(1)} style={styles.navBtn}>
              <ChevronRight size={20} color={colors.text} />
            </Pressable>
          </View>
        </View>

        {/* カレンダーコンテナ */}
        <View style={styles.calendarCard}>
          {/* 曜日ヘッダー */}
          <View style={styles.weekRow}>
            {weekdays.map((w, idx) => (
              <Text
                key={`weekday-${idx}`}
                style={[
                  styles.weekText,
                  idx === 0 && { color: '#ef4444' }, // 日曜：赤
                  idx === 6 && { color: '#3b82f6' }, // 土曜：青
                ]}
              >
                {w}
              </Text>
            ))}
          </View>

          {/* 日付グリッド */}
          <View style={styles.daysGrid}>
            {calendarDays.map((item, index) => {
              if (!item) {
                return <View key={`empty-${index}`} style={styles.dayCell} />;
              }

              const record = records.find((r) => r.date === item.dateString);
              const meta = record ? getLevelMeta(record.level) : null;
              const isSelected = item.dateString === selectedDate;

              return (
                <Pressable
                  key={item.dateString}
                  style={[
                    styles.dayCell,
                    meta && { backgroundColor: meta.color },
                    isSelected && styles.selectedCell,
                  ]}
                  onPress={() => setSelectedDate(item.dateString)}
                >
                  <Text
                    style={[
                      styles.dayNumber,
                      isSelected && { fontWeight: '800', color: colors.text },
                    ]}
                  >
                    {item.dayNumber}
                  </Text>
                  {meta && <Text style={styles.cellEmoji}>{meta.emoji}</Text>}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 選択した日の詳細カード & 編集ボタン */}
        <View style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <Text style={styles.detailDateText}>
              {t('calendar.recordFor', { date: selectedDate })}
            </Text>
            <Pressable style={styles.editButton} onPress={handleOpenEdit}>
              <Text style={styles.editButtonText}>
                {selectedRecord ? t('calendar.edit') : t('calendar.add')}
              </Text>
            </Pressable>
          </View>

          {selectedRecord && selectedMeta ? (
            <View style={styles.detailBody}>
              <Text style={[styles.detailLevel, { color: selectedMeta.darkColor }]}>
                {t('calendar.levelLine', {
                  emoji: selectedMeta.emoji,
                  level: selectedMeta.level,
                  label: t(`levels.${selectedRecord.level}.label`),
                })}
              </Text>
              <Text style={styles.detailMemo}>
                {selectedRecord.memo ? selectedRecord.memo : t('calendar.noMemo')}
              </Text>
            </View>
          ) : (
            <Text style={styles.emptyText}>{t('calendar.noRecord')}</Text>
          )}
        </View>
      </ScrollView>

      {/* 気分・メモ編集モーダル */}
      <Modal visible={isEditing} transparent animationType="fade">
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            style={styles.modalOverlay}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <View style={styles.modalContent}>
              <ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.modalTitle}>
                  {t('calendar.editTitle', { date: selectedDate })}
                </Text>

                <Text style={styles.sectionLabel}>{t('calendar.selectLevel')}</Text>
                <LevelSelector selected={editLevel} onSelect={setEditLevel} />

                <Text style={styles.sectionLabel}>{t('record.memoLabel')}</Text>
                <TextInput
                  style={styles.memoInput}
                  placeholder={t('calendar.memoPlaceholder')}
                  placeholderTextColor={colors.textMuted}
                  value={editMemo}
                  onChangeText={setEditMemo}
                  multiline
                  maxLength={200}
                />

                <View style={styles.modalActions}>
                  <Pressable style={styles.cancelBtn} onPress={() => setIsEditing(false)}>
                    <Text style={styles.cancelBtnText}>{t('calendar.cancel')}</Text>
                  </Pressable>
                  <Pressable style={styles.saveBtn} onPress={handleSave}>
                    <Text style={styles.saveBtnText}>{t('calendar.save')}</Text>
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.md, paddingBottom: spacing.xl * 2 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  monthTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  navControls: { flexDirection: 'row', gap: spacing.xs },
  navBtn: {
    padding: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  calendarCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.sm,
  },
  weekText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    padding: 2,
  },
  selectedCell: {
    borderWidth: 2,
    borderColor: '#0f172a',
  },
  dayNumber: { fontSize: 12, fontWeight: '600', color: colors.text },
  cellEmoji: { fontSize: 13, marginTop: 1 },
  detailCard: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  detailDateText: { fontSize: 14, fontWeight: '700', color: colors.text },
  editButton: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
  editButtonText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  detailBody: { marginTop: spacing.xs },
  detailLevel: { fontSize: 15, fontWeight: '700' },
  detailMemo: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  emptyText: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: colors.text, marginBottom: spacing.md, textAlign: 'center' },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: colors.textMuted, marginVertical: spacing.sm },
  memoInput: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 80,
    fontSize: 14,
    color: colors.text,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.md },
  cancelBtnText: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
  saveBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: radius.md,
  },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});