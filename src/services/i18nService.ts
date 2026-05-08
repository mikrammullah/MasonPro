import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../locales/en.json';
import es from '../locales/es.json';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
] as const;

export function initI18n(language: string = 'en') {
  if (!i18n.isInitialized) {
    i18n
      .use(initReactI18next)
      .init({
        resources: {
          en: { translation: en },
          es: { translation: es },
        },
        lng: language,
        fallbackLng: 'en',
        interpolation: { escapeValue: false },
        compatibilityJSON: 'v3',
      });
  } else {
    i18n.changeLanguage(language);
  }
}

export default i18n;
