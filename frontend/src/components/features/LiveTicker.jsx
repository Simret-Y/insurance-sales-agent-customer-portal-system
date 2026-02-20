import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowTrendingUpIcon, MegaphoneIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';

const LiveTicker = () => {
    const { t } = useTranslation();
    const newsItems = [
        t("ticker.news_1"),
        t("ticker.news_2"),
        t("ticker.news_3"),
        t("ticker.news_4")
    ];

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        if (!isVisible) return;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % newsItems.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [isVisible, newsItems.length]);

    if (!isVisible) return null;

    return (
        <div className="bg-primary-950 border-b border-primary-800/50 text-white relative z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden flex-1">
                    <div className="flex items-center gap-1.5 text-accent-400 font-bold text-xs uppercase tracking-widest bg-accent-500/10 px-2 py-1 rounded border border-accent-500/20 shrink-0">
                        <span className="w-1.5 h-1.5 bg-accent-500 rounded-full animate-pulse"></span>
                        {t('ticker.live_update')}
                    </div>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="text-sm font-medium text-white/90 truncate cursor-pointer hover:text-accent-300 transition-colors"
                        >
                            {newsItems[currentIndex]}
                        </motion.div>
                    </AnimatePresence>
                </div>
                <div className="flex items-center gap-4 shrink-0 ml-4">
                    <div className="hidden md:flex items-center gap-2 text-xs text-status-success font-bold bg-status-success/10 px-2 py-1 rounded">
                        <ArrowTrendingUpIcon className="h-3 w-3" /> TS-Index +2.4%
                    </div>
                    <button onClick={() => setIsVisible(false)} className="text-white/50 hover:text-white transition-colors p-1">
                        <XMarkIcon className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default LiveTicker;
