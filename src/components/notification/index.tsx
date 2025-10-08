import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

declare global {
    interface Window {
        Pusher: typeof Pusher;
    }
}

window.Pusher = Pusher;

const echo = new Echo({
    broadcaster: 'pusher',
    key: '52ed9e8125a77df1e1b6',
    cluster: 'ap3',
    forceTLS: true,
});

interface NotificationData {
    message?: string;
    description?: string;
    [key: string]: any;
}

interface Notification {
    id: number | string;
    read_at?: string | null;
    data?: NotificationData;
    message?: string;
}

interface NotificationSystemProps {
    userId: number | string;
    token: string;
}

const NotificationSystem: React.FC<NotificationSystemProps> = ({ userId, token }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/notifications`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!res.ok) throw new Error('Network response was not ok');
            const data: Notification[] = await res.json();
            setNotifications(data);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    };

    const markAsRead = async (id: number | string) => {
        try {
            await fetch(`${import.meta.env.VITE_API_URL}/notifications/${id}/read`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            fetchNotifications();
        } catch (error) {
            console.error('Error marking notification as read', error);
        }
    };

    const shouldAddNotification = useCallback((notification: Notification) => {
        if (!notification.data) return true;
        const dataKeys = Object.keys(notification.data);
        const onlyMessageAndDescription =
            dataKeys.length <= 2 &&
            dataKeys.every((key) => key === 'message' || key === 'description');
        return !onlyMessageAndDescription; 
    }, []);

    useEffect(() => {
        fetchNotifications();

        echo.private(`App.Models.User.${userId}`).notification((notification: Notification) => {
            toast.info(notification.message || notification.data?.message || 'Yangi bildirishnoma keldi!');

            if (shouldAddNotification(notification)) {
                setNotifications((prev) => [notification, ...prev]);
            }
        });

        return () => {
            echo.leave(`App.Models.User.${userId}`);
        };
    }, [userId, shouldAddNotification]);

    return (
        <div className="p-4">
            <h2 className="text-xl font-bold mb-4">Bildirishnomalar</h2>
            <ul className="space-y-2">
                {notifications.map((notif) => (
                    <li
                        key={notif.id}
                        className={`p-3 rounded shadow-md cursor-pointer ${
                            notif.read_at ? 'bg-gray-200' : 'bg-yellow-100'
                        }`}
                        onClick={() => markAsRead(notif.id)}
                    >
                        <p className="text-sm">{notif.data?.message || notif.message}</p>
                        <p className="text-xs text-gray-600">{notif.data?.description}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default NotificationSystem;
