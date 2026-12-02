import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StressLevel } from '@/types';
import { STRESS_LEVELS, colors, radius, spacing } from '@/theme';

interface Props {
  selected: StressLevel | null;
  onSelect: (level: StressLevel) => void;
}

export const LevelSelector: React.FC<Props> = ({ selected, onSelect }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {STRESS_LEVELS.map((meta) => {
        const isSelected = selected === meta.level;
        return (
          <Pressable
            key={meta.level}
            onPress={() => onSelect(meta.level)}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: meta.color,
                borderColor: isSelected ? meta.darkColor : 'transparent',
                transform: [{ scale: pressed ? 0.98 : isSelected ? 1.02 : 1 }],
              },
              isSelected && styles.selectedShadow,
            ]}
          >
            <Text style={styles.emoji}>{meta.emoji}</Text>
            <View style={styles.textCol}>
              <Text style={[styles.label, { color: meta.darkColor }]}>
                Lv.{meta.level} {t(`levels.${meta.level}.label`)}
              </Text>
              <Text style={styles.description}>{t(`levels.${meta.level}.desc`)}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    gap: spacing.md,
  },
  selectedShadow: {
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  emoji: {
    fontSize: 32,
  },
  textCol: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
});
