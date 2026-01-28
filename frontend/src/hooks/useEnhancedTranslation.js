import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import { useMemo } from 'react';

export const useEnhancedTranslation = (namespace = 'translation') => {
    const { t, i18n } = useTranslation(namespace);
    const { currentLanguage, isRTL, formatText, getLocalizedContent } = useLanguage();

    const translate = useMemo(() => {
        return (key, options = {}) => {
            try {
                const translation = t(key, options);
                if (translation === key && !key.includes('.')) {
                    const commonTranslation = t(`common.${key}`, options);
                    if (commonTranslation !== `common.${key}`) {
                        return commonTranslation;
                    }
                }
                return translation;
            } catch (error) {
                console.warn(`Translation error for key: ${key}`, error);
                return key;
            }
        };
    }, [t]);

    const formatNumber = (number, options = {}) => {
        if (number === null || number === undefined) return '';
        return new Intl.NumberFormat(currentLanguage.code, options).format(number);
    };

    const formatCurrency = (amount, currency = 'ETB', options = {}) => {
        if (amount === null || amount === undefined) return '';
        const defaultOptions = {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2
        };
        return new Intl.NumberFormat(currentLanguage.code, {
            ...defaultOptions,
            ...options
        }).format(amount);
    };

    const formatDate = (date, options = {}) => {
        if (!date) return '';
        const dateObj = date instanceof Date ? date : new Date(date);
        const defaultOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        return new Intl.DateTimeFormat(currentLanguage.code, {
            ...defaultOptions,
            ...options
        }).format(dateObj);
    };

    return {
        t: translate,
        translate,
        formatDate,
        formatNumber,
        formatCurrency,
        formatText,
        getLocalizedContent,
        currentLanguage,
        isRTL: isRTL(),
        i18n
    };
};

export default useEnhancedTranslation;