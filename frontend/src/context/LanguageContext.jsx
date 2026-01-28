import React, { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { availableLanguages } from '../i18n';

const LanguageContext = createContext();

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};

export const LanguageProvider = ({ children }) => {
    const { i18n } = useTranslation();
    const [currentLanguage, setCurrentLanguage] = useState(
        availableLanguages.find(lang => lang.code === i18n.language) || availableLanguages[0]
    );
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const handleLanguageChange = (lng) => {
            const newLanguage = availableLanguages.find(lang => lang.code === lng) || availableLanguages[0];
            setCurrentLanguage(newLanguage);
            document.documentElement.dir = newLanguage.dir;
            document.documentElement.lang = lng;
            localStorage.setItem('i18nextLng', lng);
        };

        i18n.on('languageChanged', handleLanguageChange);
        handleLanguageChange(i18n.language);

        return () => {
            i18n.off('languageChanged', handleLanguageChange);
        };
    }, [i18n]);

    const changeLanguage = async (languageCode) => {
        if (languageCode === currentLanguage.code) return;
        
        setIsLoading(true);
        try {
            await i18n.changeLanguage(languageCode);
        } catch (error) {
            console.error('Failed to change language:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const isRTL = () => {
        return currentLanguage.dir === 'rtl';
    };

    const formatText = (text) => {
        return text || '';
    };

    const getLocalizedContent = (content) => {
        if (typeof content === 'object' && content !== null) {
            return content[currentLanguage.code] || content['en'] || content[Object.keys(content)[0]];
        }
        return content;
    };

    const value = {
        currentLanguage,
        availableLanguages,
        changeLanguage,
        isRTL,
        formatText,
        getLocalizedContent,
        isLoading
    };

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
};

export default LanguageProvider;