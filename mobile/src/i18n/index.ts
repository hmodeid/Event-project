import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { en } from './en';
import { ar } from './ar';

const deviceLocale = Localization.getLocales()[0]?.languageCode ?? 'ar';
const defaultLanguage = ['ar', 'en'].includes(deviceLocale) ? deviceLocale : 'ar';

i18n.use(initReactI18next).init({
  resources: { en, ar },
  lng: defaultLanguage,
  fallbackLng: 'ar',
  interpolation: { escapeValue: false },
  compatibilityJSON: 'v3',
});

export default i18n;

export const changeLanguage = (lang: 'ar' | 'en') => i18n.changeLanguage(lang);
