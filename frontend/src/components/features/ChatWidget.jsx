import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatBubbleLeftRightIcon, XMarkIcon, PaperAirplaneIcon, PaperClipIcon, FaceSmileIcon } from '@heroicons/react/24/outline';
import { BASE_URL } from '../../services/api';

const predefinedAnswers = {
    "hello": "Hi there! Welcome to Tsehay Insurance. How can I help you today?",
    "hi": "Hello! How can our support team assist you?",
    "quote": "You can get a quote by clicking on 'Get a Quote' in the top right, or using our Smart Quote Calculator on the homepage.",
    "claim": "To file a claim, please log in to your dashboard and navigate to Claims -> New Claim.",
    "contact": "You can reach us at +251 114 705 381 or visit our Contact page.",
    "default": "Thanks for your message! Our agents are currently busy, but please leave your email and we'll get back to you shortly."
};

const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Welcome to Tsehay Insurance! How can we protect what matters to you today?", sender: 'bot', time: new Date() }
    ]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        const userText = inputValue;
        const newUserMsg = { id: Date.now(), text: userText, sender: 'user', time: new Date() };
        setMessages(prev => [...prev, newUserMsg]);
        setInputValue("");
        setIsTyping(true);

        try {
            // Updated to fetch from real backend using global BASE_URL
            const response = await fetch(`${BASE_URL}/ai/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userText })
            });
            const data = await response.json();

            setTimeout(() => {
                setIsTyping(false);
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: data.response || "I'm processing that, please hold on...",
                    sender: 'bot',
                    time: new Date()
                }]);
            }, 800);
        } catch (error) {
            console.error("AI Error:", error);
            setTimeout(() => {
                setIsTyping(false);
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: "Sorry, I'm having trouble connecting to my brain right now. Please try again later!",
                    sender: 'bot',
                    time: new Date()
                }]);
            }, 1000);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[100] font-sans">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 20 }}
                        className="absolute bottom-20 right-0 w-[350px] bg-white dark:bg-secondary-900 rounded-[2rem] shadow-premium-hover border border-secondary-100 dark:border-secondary-800 overflow-hidden flex flex-col"
                        style={{ height: '500px' }}
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-primary-600 to-accent-500 p-4 text-white flex justify-between items-center shadow-md">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                                        <ChatBubbleLeftRightIcon className="h-6 w-6" />
                                    </div>
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-status-success rounded-full border-2 border-primary-600"></div>
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm tracking-wide">Tsehay Virtual Assistant</h3>
                                    <p className="text-[10px] text-white/80 font-medium">Typically replies instantly</p>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white transition-colors bg-white/10 p-1.5 rounded-full hover:bg-white/20">
                                <XMarkIcon className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 p-4 overflow-y-auto bg-secondary-50/50 dark:bg-secondary-950/50 flex flex-col gap-4">
                            {messages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${msg.sender === 'user'
                                        ? 'bg-primary-600 text-white rounded-tr-sm'
                                        : 'bg-white dark:bg-secondary-800 text-secondary-800 dark:text-secondary-100 border border-secondary-100 dark:border-secondary-700 rounded-tl-sm'
                                        }`}>
                                        <p className="leading-relaxed">{msg.text}</p>
                                        <span className={`text-[9px] mt-1 block font-medium ${msg.sender === 'user' ? 'text-primary-100 text-right' : 'text-secondary-400'}`}>
                                            {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white dark:bg-secondary-800 border border-secondary-100 dark:border-secondary-700 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
                                        <div className="w-1.5 h-1.5 bg-secondary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                        <div className="w-1.5 h-1.5 bg-secondary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                        <div className="w-1.5 h-1.5 bg-secondary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input Area */}
                        <div className="p-3 bg-white dark:bg-secondary-900 border-t border-secondary-100 dark:border-secondary-800">
                            <form onSubmit={handleSend} className="flex items-center gap-2">
                                <button type="button" className="text-secondary-400 hover:text-primary-600 transition-colors p-2">
                                    <PaperClipIcon className="h-5 w-5" />
                                </button>
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder="Type your message..."
                                    className="flex-1 bg-secondary-50 dark:bg-secondary-800 border-none rounded-xl px-4 py-2.5 text-sm focus:ring-1 focus:ring-primary-500 outline-none text-secondary-900 dark:text-white placeholder-secondary-400"
                                />
                                <button type="button" className="text-secondary-400 hover:text-accent-500 transition-colors hidden sm:block">
                                    <FaceSmileIcon className="h-5 w-5" />
                                </button>
                                <button type="submit" disabled={!inputValue.trim()} className="bg-primary-600 text-white p-2.5 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md">
                                    <PaperAirplaneIcon className="h-5 w-5" />
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`w-16 h-16 rounded-full shadow-premium flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-secondary-800 text-white' : 'bg-gradient-to-tr from-primary-600 to-accent-500 text-white'
                    }`}
            >
                {isOpen ? <XMarkIcon className="h-8 w-8" /> : (
                    <div className="relative">
                        <ChatBubbleLeftRightIcon className="h-8 w-8" />
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                        </span>
                    </div>
                )}
            </motion.button>
        </div>
    );
};

export default ChatWidget;
