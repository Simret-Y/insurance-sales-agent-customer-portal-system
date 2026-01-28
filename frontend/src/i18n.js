import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enTranslations from './locales/en.json';
import amTranslations from './locales/am.json';
import orTranslations from './locales/or.json';
import tiTranslations from './locales/ti.json';

// Language configuration
const languages = {
    en: {
        translation: enTranslations,
        name: 'English',
        flag: '🇺🇸',
        dir: 'ltr'
    },
    am: {
        translation: amTranslations,
        name: 'አማርኛ',
        flag: '🇪🇹',
        dir: 'ltr'
    },
    or: {
        translation: orTranslations,
        name: 'Afaan Oromoo',
        flag: '🇪🇹',
        dir: 'ltr'
    },
    ti: {
        translation: tiTranslations,
        name: 'ትግርኛ',
        flag: '🇪🇹',
        dir: 'ltr'
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: languages,
        fallbackLng: 'en',
        debug: process.env.NODE_ENV === 'development',
        interpolation: {
            escapeValue: false
        },
        detection: {
            order: ['localStorage', 'cookie', 'navigator', 'htmlTag'],
            caches: ['localStorage', 'cookie'],
            lookupLocalStorage: 'i18nextLng',
            lookupCookie: 'i18nextLng',
            checkWhitelist: true
        },
        whitelist: Object.keys(languages),
        load: 'languageOnly',
        cleanCode: true,
        nonExplicitWhitelist: true
    });

// Export language configuration for use in components
export const availableLanguages = Object.keys(languages).map(code => ({
    code,
    name: languages[code].name,
    flag: languages[code].flag,
    dir: languages[code].dir
}));

export default i18n;
