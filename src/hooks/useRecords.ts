import { useCallback, useEffect, useState } from 'react';
import { StressLevel, StressRecord } from '@/types';
import { getAllRecords, upsertRecord, deleteRecord as deleteRecordFromStorage } from '@/utils/storage';

export function useRecords() {
  const [records, setRecords] = useState<StressRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const all = await getAllRecords();
    setRecords(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const saveRecord = useCallback(
    async (date: string, level: StressLevel, memo?: string) => {
      await upsertRecord(date, level, memo);
      await reload();
    },
    [reload]
  );

  const removeRecord = useCallback(
    async (id: string) => {
      await deleteRecordFromStorage(id);
      await reload();
    },
    [reload]
  );

  return { records, loading, reload, saveRecord, removeRecord };
}
