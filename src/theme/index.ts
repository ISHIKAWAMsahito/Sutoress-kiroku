import { StressLevelMeta } from '@/types';

export const colors = {
  background: '#F7F5EF', // warm off-white
  surface: '#FFFFFF',
  surfaceSoft: '#F1EFE7',
  text: '#3A3A34',
  textMuted: '#8A8A7E',
  border: '#E7E4D8',
  primary: '#7FB8A4', // pastel green
  primarySoft: '#DCEEE6',
  accentBlue: '#A9C7E0',
  shadow: 'rgba(58, 58, 52, 0.08)',
};

// 5段階のストレスレベル定義
export const STRESS_LEVELS: StressLevelMeta[] = [
  {
    level: 1,
    emoji: '🌿',
    label: '平穏',
    description: 'リラックスできている',
    color: '#DFF0E4', // ミントグリーン
    darkColor: '#4E9C77',
  },
  {
    level: 2,
    emoji: '☁️',
    label: 'ちょっと気になる',
    description: '軽い引っかかりがある',
    color: '#DCEAF5', // ペールブルー
    darkColor: '#5C8CB0',
  },
  {
    level: 3,
    emoji: '🌧️',
    label: 'モヤモヤ',
    description: '疲れ気味・すっきりしない',
    color: '#FBF1D2', // ソフトイエロー
    darkColor: '#C7A02E',
  },
  {
    level: 4,
    emoji: '⚡',
    label: 'イライラ',
    description: '負荷が大きい',
    color: '#FBE1CC', // ペールオレンジ
    darkColor: '#D07B34',
  },
  {
    level: 5,
    emoji: '💥',
    label: '限界',
    description: 'キャパオーバー',
    color: '#F6D9D6', // サーモンピンク
    darkColor: '#C4574C',
  },
];

export const getLevelMeta = (level: number): StressLevelMeta =>
  STRESS_LEVELS.find((l) => l.level === level) ?? STRESS_LEVELS[0];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  full: 999,
};
