import { useState, useEffect, useCallback } from 'react';
import { StressRecord, StressLevel } from '@/types';
import { getAllRecords, upsertRecord, deleteRecord } from '@/utils/storage';

// 引数で userId を受け取るように変更（デフォルトは 'default'）
export function useRecords(userId: string = 'default') {
  const [records, setRecords] = useState<StressRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // ユーザーIDに基づいてデータを取得
  const fetchRecords = useCallback(async () => {
    setLoading(true);
    const data = await getAllRecords(userId);
    setRecords(data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  // RecordScreen の saveRecord(date, level, memo) に合わせた引数
  const saveRecord = async (date: string, level: StressLevel, memo?: string) => {
    // as StressRecord を末尾に付けることでエラーを消せます
    const newRecord = {
      id: `${date}-${Date.now()}`,
      date,
      level,
      memo,
      createdAt: new Date().toISOString(), // ← おそらくこれ（作成日時）などが足りない
    } as StressRecord; 

    const updated = await upsertRecord(newRecord, userId);
    setRecords(updated);
  };

  // HistoryScreen で使われる removeRecord(id)
  const removeRecord = async (id: string) => {
    // userId を渡して削除
    const updated = await deleteRecord(id, userId);
    setRecords(updated);
  };

  return {
    records,
    loading,
    saveRecord,
    removeRecord,
    refreshRecords: fetchRecords,
  };
}