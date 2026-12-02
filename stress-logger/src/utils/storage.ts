import AsyncStorage from '@react-native-async-storage/async-storage';
import { StressRecord } from '@/types';

// 今日の日付を取得するヘルパー
export const todayISODate = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ユーザーIDを含めた一意のストレージキーを生成
const getStorageKey = (userId: string) => `@stress_records_${userId}`;

export const getAllRecords = async (userId: string = 'default'): Promise<StressRecord[]> => {
  try {
    const json = await AsyncStorage.getItem(getStorageKey(userId));
    if (!json) return [];
    
    // 日付が新しい順（降順）にソートして返す
    const records: StressRecord[] = JSON.parse(json);
    return records.sort((a, b) => (a.date < b.date ? 1 : -1));
  } catch (error) {
    console.error('Failed to get records:', error);
    return [];
  }
};

export const upsertRecord = async (
  record: StressRecord,
  userId: string = 'default'
): Promise<StressRecord[]> => {
  try {
    const records = await getAllRecords(userId);
    // 同一日の記録がすでに存在するかチェック
    const existingIndex = records.findIndex((r) => r.date === record.date);

    let updatedRecords: StressRecord[];
    if (existingIndex >= 0) {
      // 既存データがある場合は上書き（IDは維持）
      updatedRecords = [...records];
      updatedRecords[existingIndex] = {
        ...updatedRecords[existingIndex],
        level: record.level,
        memo: record.memo,
      };
    } else {
      // 新規データの場合は追加
      updatedRecords = [record, ...records];
    }

    // 保存前に再度ソート
    updatedRecords.sort((a, b) => (a.date < b.date ? 1 : -1));
    await AsyncStorage.setItem(getStorageKey(userId), JSON.stringify(updatedRecords));
    return updatedRecords;
  } catch (error) {
    console.error('Failed to save record:', error);
    throw error;
  }
};

export const deleteRecord = async (
  id: string,
  userId: string = 'default'
): Promise<StressRecord[]> => {
  try {
    const records = await getAllRecords(userId);
    // 指定されたID以外のレコードを残す
    const updatedRecords = records.filter((r) => r.id !== id);
    await AsyncStorage.setItem(getStorageKey(userId), JSON.stringify(updatedRecords));
    return updatedRecords;
  } catch (error) {
    console.error('Failed to delete record:', error);
    throw error;
  }
};