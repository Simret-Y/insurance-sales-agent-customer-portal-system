import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import {
    BellIcon,
    EnvelopeOpenIcon,
    ShieldCheckIcon,
    ExclamationTriangleIcon,
    CurrencyDollarIcon,
    DocumentTextIcon,
    CheckCircleIcon,
    XCircleIcon,
    ClockIcon
} from "@heroicons/react/24/outline";
import moment from "moment";

const NotificationsPage = () => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [filter, setFilter] = useState('all'); // all, unread, read

    const fetchNotifications = async () => {
        try {
            const res = await api.get("/notifications");
            setNotifications(res.data.notifications || []);
            setUnreadCount(res.data.unreadCount || 0);
        } catch (error) {
            console.error("Failed to fetch notifications", error);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error("Failed to mark as read");
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put("/notifications/read-all");
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error("Failed to mark all as read");
        }
    };

    const getNotificationIcon = (type) => {
        const iconMap = {
            policy_created: ShieldCheckIcon,
            policy_expiring: ClockIcon,
            policy_renewed: CheckCircleIcon,
            claim_submitted: DocumentTextIcon,
            claim_approved: CheckCircleIcon,
            claim_rejected: XCircleIcon,
            payment_due: CurrencyDollarIcon,
            payment_received: CheckCircleIcon,
            payment_overdue: ExclamationTriangleIcon,
            system_announcement: BellIcon
        };
        return iconMap[type] || BellIcon;
    };

    const getNotificationColor = (type, priority) => {
        if (priority === 'urgent') return 'bg-red-100 text-red-600';
        if (priority === 'high') return 'bg-orange-100 text-orange-600';

        const colorMap = {
            policy_created: 'bg-blue-100 text-blue-600',
            policy_expiring: 'bg-yellow-100 text-yellow-600',
            claim_approved: 'bg-green-100 text-green-600',
            claim_rejected: 'bg-red-100 text-red-600',
            payment_received: 'bg-green-100 text-green-600',
            payment_overdue: 'bg-red-100 text-red-600'
        };
        return colorMap[type] || 'bg-gray-100 text-gray-600';
    };

    const filteredNotifications = notifications.filter(n => {
        if (filter === 'unread') return !n.isRead;
        if (filter === 'read') return n.isRead;
        return true;
    });

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-12">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 font-heading">Notifications</h1>
                    <p className="text-gray-500 mt-1">
                        {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
                    </p>
                </div>
                {unreadCount > 0 && (
                    <Button
                        onClick={markAllAsRead}
                        variant="outline"
                        size="sm"
                    >
                        <EnvelopeOpenIcon className="h-4 w-4 mr-2" />
                        Mark all as read
                    </Button>
                )}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 border-b border-gray-200">
                {[
                    { id: 'all', label: 'All', count: notifications.length },
                    { id: 'unread', label: 'Unread', count: unreadCount },
                    { id: 'read', label: 'Read', count: notifications.length - unreadCount }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setFilter(tab.id)}
                        className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${filter === tab.id
                                ? 'border-primary-600 text-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        {tab.label} ({tab.count})
                    </button>
                ))}
            </div>

            <div className="space-y-3">
                {filteredNotifications.length === 0 && (
                    <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-lg">
                        <BellIcon className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <p className="text-lg font-medium">No notifications here</p>
                        <p className="text-sm mt-1">
                            {filter === 'unread' ? "You're all caught up!" : "No notifications to show"}
                        </p>
                    </div>
                )}

                {filteredNotifications.map((note) => {
                    const Icon = getNotificationIcon(note.type);
                    const colorClass = getNotificationColor(note.type, note.priority);

                    return (
                        <Card
                            key={note._id}
                            className={`p-5 transition-all hover:shadow-md cursor-pointer ${!note.isRead ? 'border-l-4 border-primary-500 bg-primary-50/30' : ''
                                }`}
                            onClick={() => {
                                if (!note.isRead) markAsRead(note._id);
                                if (note.actionUrl) navigate(note.actionUrl);
                            }}
                        >
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${colorClass} flex-shrink-0`}>
                                    <Icon className="h-6 w-6" />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start gap-3 mb-2">
                                        <h3 className={`font-bold text-base leading-tight ${!note.isRead ? 'text-gray-900' : 'text-gray-600'
                                            }`}>
                                            {note.title}
                                        </h3>
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            {note.priority === 'urgent' && (
                                                <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-black uppercase rounded">
                                                    Urgent
                                                </span>
                                            )}
                                            {note.priority === 'high' && (
                                                <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-black uppercase rounded">
                                                    High
                                                </span>
                                            )}
                                            <span className="text-xs text-gray-400 whitespace-nowrap">
                                                {moment(note.createdAt).fromNow()}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-gray-600 text-sm mb-3 leading-relaxed">
                                        {note.message}
                                    </p>

                                    {note.relatedEntity?.entityNumber && (
                                        <div className="text-xs text-gray-500 mb-2">
                                            <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                                                {note.relatedEntity.entityNumber}
                                            </span>
                                        </div>
                                    )}

                                    {note.actionUrl && note.actionLabel && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (!note.isRead) markAsRead(note._id);
                                                navigate(note.actionUrl);
                                            }}
                                            className="text-sm text-primary-600 hover:text-primary-700 font-bold hover:underline"
                                        >
                                            {note.actionLabel} →
                                        </button>
                                    )}
                                </div>

                                {!note.isRead && (
                                    <button
                                        className="text-gray-400 hover:text-primary-600 transition-colors flex-shrink-0"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            markAsRead(note._id);
                                        }}
                                        title="Mark as read"
                                    >
                                        <EnvelopeOpenIcon className="h-5 w-5" />
                                    </button>
                                )}
                            </div>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};

export default NotificationsPage;
