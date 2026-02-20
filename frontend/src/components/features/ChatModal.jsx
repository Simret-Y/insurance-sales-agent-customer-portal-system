import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ContextualChat from "./ContextualChat";

const ChatModal = ({ isOpen, onClose, entityId, entityModel, title }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]"
                >
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-[120] h-10 w-10 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full flex items-center justify-center transition-colors shadow-sm"
                    >
                        <XMarkIcon className="h-6 w-6" />
                    </button>

                    {/* Wrapping ContextualChat inside an unconstrained div so it takes up space naturally */}
                    <div className="flex-1 w-full bg-slate-50 relative p-6 mt-10">
                        <ContextualChat
                            entityId={entityId}
                            entityModel={entityModel}
                            title={title || "Secure Communication Channel"}
                        />
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ChatModal;
