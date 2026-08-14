export type StressLevel = 1 | 2 | 3 | 4 | 5;

export interface StressRecord {
  id: string; // UUID
  date: string; // YYYY-MM-DD
  level: StressLevel;
  memo?: string;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
}

export interface StressLevelMeta {
  level: StressLevel;
  emoji: string;
  label: string;
  description: string;
  color: string; // background
  darkColor: string; // accent / text on light
}
