import { createContext, useContext, useEffect, useState } from "react";
import { useChat } from "./ChatContext";
import * as notificationService from "../services/notificationService";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { useSelector } from "react-redux";

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const { socket } = useChat();
    const user = useSelector((state) => state.auth.user);

    useEffect(() => {
        if (user) {
            fetchNotifications();
        } else {
            setNotifications([]);
            setUnreadCount(0);
        }
    }, [user]);

    useEffect(() => {
        if (socket) {
            socket.on("newNotification", (notification) => {
                // Transform the notification to include formatted time for the UI
                const enhancedNotification = {
                    ...notification,
                    time: "Just now",
                    id: notification._id // Map _id to id for component consistency
                };

                setNotifications((prev) => [enhancedNotification, ...prev]);
                setUnreadCount((prev) => prev + 1);

                // Show a toast for the new notification
                toast.info(enhancedNotification.title, {
                    description: enhancedNotification.message,
                });
            });

            return () => socket.off("newNotification");
        }
    }, [socket]);

    const fetchNotifications = async () => {
        try {
            const response = await notificationService.getNotifications();
            if (response.success) {
                const formattedNotifications = response.data.map(n => ({
                    ...n,
                    id: n._id,
                    time: formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })
                }));
                setNotifications(formattedNotifications);
                setUnreadCount(formattedNotifications.filter(n => !n.read).length);
            }
        } catch (error) {
            console.error("Error fetching notifications:", error);
        }
    };

    const markRead = async (id) => {
        try {
            await notificationService.markAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            toast.error("Failed to mark notification as read");
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationService.markAllRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
            toast.success("All notifications marked as read");
        } catch (error) {
            toast.error("Failed to mark all as read");
        }
    };

    const removeNotification = async (id) => {
        try {
            const notification = notifications.find(n => n.id === id);
            await notificationService.deleteNotification(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
            if (notification && !notification.read) {
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
        } catch (error) {
            toast.error("Failed to delete notification");
        }
    };

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                markRead,
                markAllAsRead,
                removeNotification,
                fetchNotifications,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
};
