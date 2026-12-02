import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// カレンダー用のアイコン（Calendar）を追加でインポートします
import { NotebookPen, Calendar, BarChart3 } from 'lucide-react-native'; 
import { RecordScreen } from '@/screens/RecordScreen';
// 新しく作ったカレンダー画面をインポートします
import { CalendarScreen } from '@/screens/CalendarScreen'; 
import { StatsScreen } from '@/screens/StatsScreen';
import { colors } from '@/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    border: colors.border,
    primary: colors.primary,
  },
};

export const RootNavigator: React.FC = () => {
  // ↓ ② セーフエリアのインセット値を取得
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            // ↓ ③ 元の固定値に `insets.bottom` を加算する
            height: 64 + insets.bottom,
            paddingBottom: 10 + insets.bottom,
            paddingTop: 8,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        }}
      >
        <Tab.Screen
          name="Record"
          component={RecordScreen}
          options={{
            title: t('tabs.record', 'きょうの記録'),
            tabBarIcon: ({ color, size }) => <NotebookPen color={color} size={size} />,
          }}
        />
        {/* 元の HistoryScreen（一覧）を CalendarScreen（カレンダー）に置き換え */}
        <Tab.Screen
          name="Calendar"
          component={CalendarScreen} 
          options={{
            title: t('tabs.calendar', 'カレンダー'),
            tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
          }}
        />
        <Tab.Screen
          name="Stats"
          component={StatsScreen}
          options={{
            title: t('tabs.stats', 'レポート'),
            tabBarIcon: ({ color, size }) => <BarChart3 color={color} size={size} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
