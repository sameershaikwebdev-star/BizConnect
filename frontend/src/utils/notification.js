const NOTIFICATION_KEY = "bizconnectNotifications";

function getUserKey(userId) {
    return `${NOTIFICATION_KEY}_${userId}`;
}

export function getNotifications(userId) {
    if (!userId) return [];

    try {
        const stored = localStorage.getItem(
            getUserKey(userId)
        );

        if (!stored) return [];

        const notifications = JSON.parse(stored);

        return Array.isArray(notifications)
            ? notifications
            : [];
    } catch {
        return [];
    }
}

export function saveNotifications(userId, notifications) {
    if (!userId) return;

    localStorage.setItem(
        getUserKey(userId),
        JSON.stringify(notifications)
    );

    window.dispatchEvent(
        new CustomEvent("bizconnect-notifications-updated")
    );
}

export function addNotification({
                                    userId,
                                    type = "INFO",
                                    title,
                                    message,
                                    link = null,
                                }) {
    if (!userId || !title) return;

    const existing = getNotifications(userId);

    const notification = {
        id: `${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,

        type,
        title,
        message: message || "",
        link,
        read: false,
        createdAt: new Date().toISOString(),
    };

    saveNotifications(userId, [
        notification,
        ...existing,
    ]);

    return notification;
}

export function markNotificationRead(
    userId,
    notificationId
) {
    const notifications = getNotifications(userId);

    const updated = notifications.map((notification) =>
        notification.id === notificationId
            ? {
                ...notification,
                read: true,
            }
            : notification
    );

    saveNotifications(userId, updated);
}

export function markAllNotificationsRead(userId) {
    const notifications = getNotifications(userId);

    const updated = notifications.map((notification) => ({
        ...notification,
        read: true,
    }));

    saveNotifications(userId, updated);
}

export function deleteNotification(
    userId,
    notificationId
) {
    const notifications = getNotifications(userId);

    saveNotifications(
        userId,
        notifications.filter(
            (notification) =>
                notification.id !== notificationId
        )
    );
}

export function clearNotifications(userId) {
    saveNotifications(userId, []);
}

export function getUnreadCount(userId) {
    return getNotifications(userId).filter(
        (notification) => !notification.read
    ).length;
}