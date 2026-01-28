import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { GlobeAltIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { useState, useRef, useEffect } from 'react';
import { availableLanguages } from '../../i18n';

const LanguageSwitcher = ({ desktop = false }) => {
    const { i18n, t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const currentLanguage = availableLanguages.find(lang => lang.code === (i18n.language?.split('-')[0] || 'en')) || availableLanguages[0];

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
        setIsOpen(false);
        // Update document direction if needed
        const selectedLang = availableLanguages.find(lang => lang.code === lng);
        if (selectedLang) {
            document.documentElement.dir = selectedLang.dir;
        }
    };

    if (!desktop) {
        return (
            <div className="grid grid-cols-2 gap-2 p-2 bg-gray-100 rounded-lg">
                {availableLanguages.map((lang) => (
                    <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className={`py-2 px-3 rounded-md text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                            i18n.language?.startsWith(lang.code)
                                ? 'bg-primary-600 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-200'
                        }`}
                        title={lang.name}
                    >
                        <span className="text-sm">{lang.flag}</span>
                        <span className="hidden sm:inline">{lang.name}</span>
                    </button>
                ))}
            </div>
        );
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 transition-all border border-white/20 text-white"
                title={t('common.select_language')}
            >
                <GlobeAltIcon className="h-5 w-5" />
                <span className="text-sm font-medium flex items-center gap-1">
                    <span>{currentLanguage.flag}</span>
                    <span className="hidden md:inline">{currentLanguage.name}</span>
                </span>
                <ChevronDownIcon className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl overflow-hidden py-1 z-50 border border-gray-100"
                    >
                        <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                            {t('common.select_language')}
                        </div>
                        {availableLanguages.map((lang) => (
                            <button
                                key={lang.code}
                                onClick={() => changeLanguage(lang.code)}
                                className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-gray-50 ${
                                    i18n.language?.startsWith(lang.code)
                                        ? 'bg-primary-50 text-primary-700 font-bold border-r-2 border-primary-500'
                                        : 'text-gray-700'
                                }`}
                                title={`Switch to ${lang.name}`}
                            >
                                <span className="text-lg">{lang.flag}</span>
                                <div className="flex-1 text-left">
                                    <div className="font-medium">{lang.name}</div>
                                    {i18n.language?.startsWith(lang.code) && (
                                        <div className="text-xs text-primary-600">Current</div>
                                    )}
                                </div>
                                {i18n.language?.startsWith(lang.code) && (
                                    <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                                )}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LanguageSwitcher;
