import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import ja from './ja.json';
import en from './en.json';

// 端末のシステム言語コード（'ja', 'en' など）を取得
const locales = Localization.getLocales();
const deviceLanguage = locales[0]?.languageCode ?? 'en';

i18n.use(initReactI18next).init({
  resources: {
    ja: { translation: ja },
    en: { translation: en },
  },
  lng: deviceLanguage === 'ja' ? 'ja' : 'en', // 日本語以外はすべて英語をデフォルトに設定
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;