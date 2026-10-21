import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { storageKeys } from '@/shared/lib/storage';
import { en } from './locales/en';
import { tr } from './locales/tr';

export const supportedLanguages = [
  { code: 'tr', label: 'Türkçe' },
  { code: 'en', label: 'English' },
] as const;

export type LanguageCode = (typeof supportedLanguages)[number]['code'];

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { tr: { translation: tr }, en: { translation: en } },
    fallbackLng: 'tr',
    supportedLngs: supportedLanguages.map((l) => l.code),
    nonExplicitSupportedLngs: true,
    interpolation: { escapeValue: false },
    returnNull: false,
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: storageKeys.language,
      caches: ['localStorage'],
    },
  });

const syncDocumentLanguage = (language: string) => {
  document.documentElement.lang = language;
};

syncDocumentLanguage(i18n.resolvedLanguage ?? 'tr');
i18n.on('languageChanged', syncDocumentLanguage);

/** Language sent to the API (Accept-Language) so ABP returns localized errors and lookups. */
export const currentLanguage = (): LanguageCode => (i18n.resolvedLanguage === 'en' ? 'en' : 'tr');

export default i18n;
