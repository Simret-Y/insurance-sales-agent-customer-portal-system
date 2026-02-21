import React, { useState, useEffect, useRef } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import moment from "moment";
import { PaperAirplaneIcon } from "@heroicons/react/24/outline";

const ContextualChat = ({ entityId, entityModel, title = "Messages" }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [loading, setLoading] = useState(true);
    const scrollContainerRef = useRef(null);
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    const scrollToBottom = (force = false) => {
        if (!scrollContainerRef.current) return;

        const container = scrollContainerRef.current;
        const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;

        if (force || isNearBottom || isInitialLoad) {
            container.scrollTo({
                top: container.scrollHeight,
                behavior: isInitialLoad ? "auto" : "smooth"
            });
        }
    };

    const fetchMessages = async () => {
        try {
            const res = await api.get(`/messages/${entityModel}/${entityId}`);
            if (res.data.length !== messages.length) {
                setMessages(res.data);
            }
        } catch (error) {
            console.error("Failed to load messages", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (entityId) {
            fetchMessages();
            const interval = setInterval(fetchMessages, 5000);
            return () => clearInterval(interval);
        }
    }, [entityId, entityModel]);

    useEffect(() => {
        if (messages.length > 0) {
            scrollToBottom();
            if (isInitialLoad) setIsInitialLoad(false);
        }
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        const tempMsg = {
            _id: Date.now().toString(),
            message: inputValue,
            sender: { _id: user.id || user._id, firstName: user.fullName?.split(' ')[0] || user.role, role: user.role },
            createdAt: new Date().toISOString()
        };

        setMessages(prev => [...prev, tempMsg]);
        setInputValue("");
        scrollToBottom(true);

        try {
            await api.post(`/messages`, {
                entityId,
                entityModel,
                message: tempMsg.message
            });
            fetchMessages();
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[400px]">
            <div className="bg-primary-50 p-4 border-b border-primary-100 flex items-center justify-between">
                <h3 className="font-bold text-primary-900">{title}</h3>
                <span className="text-xs font-medium text-primary-600 bg-white px-2 py-1 rounded-full">{messages.length}</span>
            </div>

            <div
                ref={scrollContainerRef}
                className="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-4"
            >
                {loading && messages.length === 0 ? (
                    <div className="text-center text-sm text-gray-400 mt-4">Loading messages...</div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-sm text-gray-400 mt-4">No messages yet. Start the conversation!</div>
                ) : (
                    messages.map((msg, idx) => {
                        const isMe = msg.sender?._id === user.id || msg.sender?._id === user._id;
                        return (
                            <div key={msg._id || idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                <div className="text-[10px] text-gray-400 mb-1 px-1 flex gap-1 items-center">
                                    <span className="font-bold capitalize text-gray-600">{isMe ? "You" : (msg.sender?.firstName || msg.sender?.role || "System")}</span>
                                    <span>•</span>
                                    <span>{moment(msg.createdAt).format('HH:mm')}</span>
                                </div>
                                <div className={`max-w-[85%] text-sm px-4 py-2.5 rounded-2xl shadow-sm ${isMe ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'}`}>
                                    {msg.message}
                                </div>
                            </div>
                        )
                    })
                )}
                {/* Bottom spacer removed as we use container ref now */}
            </div>

            <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex gap-2">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
                <button
                    type="submit"
                    disabled={!inputValue.trim()}
                    className="bg-primary-600 text-white p-2 rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors"
                >
                    <PaperAirplaneIcon className="h-5 w-5" />
                </button>
            </form>
        </div>
    );
};

export default ContextualChat;
