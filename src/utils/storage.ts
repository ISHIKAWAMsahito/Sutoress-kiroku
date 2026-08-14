import AsyncStorage from '@react-native-async-storage/async-storage';
import { StressLevel, StressRecord } from '@/types';

const STORAGE_KEY = '@stress_care_app/records';

// シンプルなID生成（外部依存を増やさないための簡易UUID代替）
const generateId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const todayISODate = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

async function readAll(): Promise<StressRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StressRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('Failed to read stress records', e);
    return [];
  }
}

async function writeAll(records: StressRecord[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export async function getAllRecords(): Promise<StressRecord[]> {
  const records = await readAll();
  // 日付降順（新しい順）
  return records.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export async function getRecordByDate(date: string): Promise<StressRecord | undefined> {
  const records = await readAll();
  return records.find((r) => r.date === date);
}

/**
 * 指定日の記録を作成、または既存があれば更新する（1日1件を基本とする）。
 */
export async function upsertRecord(
  date: string,
  level: StressLevel,
  memo?: string
): Promise<StressRecord> {
  const records = await readAll();
  const nowISO = new Date().toISOString();
  const existingIndex = records.findIndex((r) => r.date === date);

  if (existingIndex >= 0) {
    const updated: StressRecord = {
      ...records[existingIndex],
      level,
      memo,
      updatedAt: nowISO,
    };
    records[existingIndex] = updated;
    await writeAll(records);
    return updated;
  }

  const newRecord: StressRecord = {
    id: generateId(),
    date,
    level,
    memo,
    createdAt: nowISO,
    updatedAt: nowISO,
  };
  records.push(newRecord);
  await writeAll(records);
  return newRecord;
}

export async function deleteRecord(id: string): Promise<void> {
  const records = await readAll();
  const filtered = records.filter((r) => r.id !== id);
  await writeAll(filtered);
}

export async function clearAllRecords(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
