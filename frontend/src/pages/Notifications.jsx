import { useEffect, useMemo, useState } from "react";
import {
    Bell,
    CheckCheck,
    Trash2,
    ShoppingBag,
    Package,
    FileCheck2,
    Info,
    RefreshCw,
    Loader2,
    AlertCircle,
    X,
} from "lucide-react";

import AppShell from "../components/AppShell";
import api from "../services/api";

function getUser() {
    try {
        return JSON.parse(
            localStorage.getItem("bizconnectUser") || "null"
        );
    } catch {
        return null;
    }
}

function formatDate(dateValue) {
    if (!dateValue) {
        return "";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

function getNotificationIcon(type) {
    const normalized = String(type || "").toUpperCase();

    if (normalized === "ORDER") {
        return ShoppingBag;
    }

    if (
        normalized === "PRODUCT" ||
        normalized === "INVENTORY"
    ) {
        return Package;
    }

    if (
        normalized === "DOCUMENT" ||
        normalized === "VERIFICATION"
    ) {
        return FileCheck2;
    }

    return Info;
}

function getNotificationClass(type) {
    const normalized = String(type || "").toUpperCase();

    if (normalized === "ORDER") {
        return "notification-type-order";
    }

    if (
        normalized === "PRODUCT" ||
        normalized === "INVENTORY"
    ) {
        return "notification-type-product";
    }

    if (
        normalized === "DOCUMENT" ||
        normalized === "VERIFICATION"
    ) {
        return "notification-type-document";
    }

    return "notification-type-info";
}

export default function Notifications() {
    const user = getUser();

    const [notifications, setNotifications] =
        useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] =
        useState(false);

    const [actionLoading, setActionLoading] =
        useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [filter, setFilter] = useState("ALL");

    const loadNotifications = async (
        showFullLoader = true
    ) => {
        if (!user?.id) {
            setError("User session not found.");
            setLoading(false);
            return;
        }

        if (showFullLoader) {
            setLoading(true);
        } else {
            setRefreshing(true);
        }

        setError("");

        try {
            const response = await api.get(
                `/notifications?userId=${user.id}`
            );

            const data = Array.isArray(response.data)
                ? response.data
                : [];

            setNotifications(data);
        } catch (err) {
            console.error(
                "Failed to load notifications:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to load notifications."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadNotifications();

        /*
         * Poll backend notifications every 30 seconds
         * so new order notifications appear without
         * manually refreshing the page.
         */
        const interval = setInterval(() => {
            loadNotifications(false);
        }, 30000);

        return () => {
            clearInterval(interval);
        };
    }, []);

    const unreadCount = useMemo(() => {
        return notifications.filter(
            (notification) =>
                !notification.read
        ).length;
    }, [notifications]);

    const filteredNotifications = useMemo(() => {
        if (filter === "UNREAD") {
            return notifications.filter(
                (notification) =>
                    !notification.read
            );
        }

        if (filter === "READ") {
            return notifications.filter(
                (notification) =>
                    notification.read
            );
        }

        return notifications;
    }, [notifications, filter]);

    const handleMarkAsRead = async (
        notification
    ) => {
        if (
            notification.read ||
            !notification.id
        ) {
            return;
        }

        setActionLoading(
            `read-${notification.id}`
        );

        setError("");
        setSuccess("");

        try {
            await api.put(
                `/notifications/${notification.id}/read?userId=${user.id}`
            );

            setNotifications((previous) =>
                previous.map((item) =>
                    item.id === notification.id
                        ? {
                            ...item,
                            read: true,
                        }
                        : item
                )
            );
        } catch (err) {
            console.error(
                "Failed to mark notification as read:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to mark notification as read."
            );
        } finally {
            setActionLoading(null);
        }
    };

    const handleMarkAllAsRead = async () => {
        if (
            !user?.id ||
            unreadCount === 0
        ) {
            return;
        }

        setActionLoading("read-all");
        setError("");
        setSuccess("");

        try {
            await api.put(
                `/notifications/read-all?userId=${user.id}`
            );

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    read: true,
                }))
            );

            setSuccess(
                "All notifications marked as read."
            );
        } catch (err) {
            console.error(
                "Failed to mark all notifications as read:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to mark all notifications as read."
            );
        } finally {
            setActionLoading(null);
        }
    };

    const handleDelete = async (
        notification
    ) => {
        if (!notification?.id) {
            return;
        }

        setActionLoading(
            `delete-${notification.id}`
        );

        setError("");
        setSuccess("");

        try {
            await api.delete(
                `/notifications/${notification.id}?userId=${user.id}`
            );

            setNotifications((previous) =>
                previous.filter(
                    (item) =>
                        item.id !==
                        notification.id
                )
            );

            setSuccess(
                "Notification deleted."
            );
        } catch (err) {
            console.error(
                "Failed to delete notification:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to delete notification."
            );
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <AppShell>
            <div className="page-container notifications-page">
                {/* Header */}
                <div className="notifications-header">
                    <div>
                        <div className="eyebrow">
                            ACTIVITY CENTER
                        </div>

                        <div className="notifications-title-row">
                            <div className="notifications-title-icon">
                                <Bell size={23} />
                            </div>

                            <div>
                                <h1>
                                    Notifications
                                </h1>

                                <p>
                                    Stay updated with
                                    your orders and
                                    account activity.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="notifications-header-actions">
                        <button
                            className="refresh-btn"
                            onClick={() =>
                                loadNotifications(
                                    false
                                )
                            }
                            disabled={
                                refreshing ||
                                loading
                            }
                        >
                            <RefreshCw
                                size={16}
                                className={
                                    refreshing
                                        ? "spin"
                                        : ""
                                }
                            />
                            Refresh
                        </button>

                        {unreadCount > 0 && (
                            <button
                                className="secondary-btn"
                                onClick={
                                    handleMarkAllAsRead
                                }
                                disabled={
                                    actionLoading ===
                                    "read-all"
                                }
                            >
                                {actionLoading ===
                                "read-all" ? (
                                    <Loader2
                                        size={16}
                                        className="spin"
                                    />
                                ) : (
                                    <CheckCheck
                                        size={16}
                                    />
                                )}
                                Mark all as read
                            </button>
                        )}
                    </div>
                </div>

                {/* Alerts */}
                {error && (
                    <div className="cart-alert cart-alert-error">
                        <AlertCircle size={18} />

                        <span>{error}</span>

                        <button
                            className="alert-close-btn"
                            onClick={() =>
                                setError("")
                            }
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {success && (
                    <div className="cart-alert cart-alert-success">
                        <CheckCheck size={18} />

                        <span>{success}</span>

                        <button
                            className="alert-close-btn"
                            onClick={() =>
                                setSuccess("")
                            }
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Summary */}
                <div className="notifications-summary">
                    <div>
                        <span>
                            Total notifications
                        </span>

                        <strong>
                            {notifications.length}
                        </strong>
                    </div>

                    <div>
                        <span>Unread</span>

                        <strong>
                            {unreadCount}
                        </strong>
                    </div>
                </div>

                {/* Filters */}
                <div className="notifications-filter-bar">
                    <button
                        className={
                            filter === "ALL"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setFilter("ALL")
                        }
                    >
                        All
                        <span>
                            {notifications.length}
                        </span>
                    </button>

                    <button
                        className={
                            filter === "UNREAD"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setFilter("UNREAD")
                        }
                    >
                        Unread
                        <span>
                            {unreadCount}
                        </span>
                    </button>

                    <button
                        className={
                            filter === "READ"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setFilter("READ")
                        }
                    >
                        Read
                        <span>
                            {notifications.length -
                                unreadCount}
                        </span>
                    </button>
                </div>

                {/* Notification list */}
                {loading ? (
                    <div className="notifications-loading">
                        <Loader2
                            size={30}
                            className="spin"
                        />

                        <p>
                            Loading notifications...
                        </p>
                    </div>
                ) : filteredNotifications.length ===
                0 ? (
                    <div className="notifications-empty">
                        <div className="notifications-empty-icon">
                            <Bell size={38} />
                        </div>

                        <h2>
                            {notifications.length ===
                            0
                                ? "No notifications yet"
                                : "No matching notifications"}
                        </h2>

                        <p>
                            {notifications.length ===
                            0
                                ? "New order and account activity will appear here."
                                : "Try changing the notification filter."}
                        </p>
                    </div>
                ) : (
                    <div className="notifications-list">
                        {filteredNotifications.map(
                            (notification) => {
                                const Icon =
                                    getNotificationIcon(
                                        notification.type
                                    );

                                const typeClass =
                                    getNotificationClass(
                                        notification.type
                                    );

                                const isDeleting =
                                    actionLoading ===
                                    `delete-${notification.id}`;

                                const isReading =
                                    actionLoading ===
                                    `read-${notification.id}`;

                                return (
                                    <div
                                        key={
                                            notification.id
                                        }
                                        className={`notification-card ${
                                            notification.read
                                                ? "read"
                                                : "unread"
                                        }`}
                                    >
                                        <div
                                            className={`notification-icon ${typeClass}`}
                                        >
                                            <Icon
                                                size={20}
                                            />
                                        </div>

                                        <div className="notification-content">
                                            <div className="notification-card-top">
                                                <div>
                                                    <div className="notification-title-row">
                                                        <h3>
                                                            {
                                                                notification.title
                                                            }
                                                        </h3>

                                                        {!notification.read && (
                                                            <span className="unread-dot" />
                                                        )}
                                                    </div>

                                                    {notification.type && (
                                                        <span className="notification-type">
                                                            {String(
                                                                notification.type
                                                            ).replace(
                                                                /_/g,
                                                                " "
                                                            )}
                                                        </span>
                                                    )}
                                                </div>

                                                <span className="notification-date">
                                                    {formatDate(
                                                        notification.createdAt
                                                    )}
                                                </span>
                                            </div>

                                            {notification.message && (
                                                <p>
                                                    {
                                                        notification.message
                                                    }
                                                </p>
                                            )}

                                            <div className="notification-actions">
                                                {!notification.read && (
                                                    <button
                                                        onClick={() =>
                                                            handleMarkAsRead(
                                                                notification
                                                            )
                                                        }
                                                        disabled={
                                                            isReading ||
                                                            actionLoading !==
                                                            null
                                                        }
                                                    >
                                                        {isReading ? (
                                                            <Loader2
                                                                size={
                                                                    14
                                                                }
                                                                className="spin"
                                                            />
                                                        ) : (
                                                            <CheckCheck
                                                                size={
                                                                    14
                                                                }
                                                            />
                                                        )}
                                                        Mark as
                                                        read
                                                    </button>
                                                )}

                                                <button
                                                    className="notification-delete-btn"
                                                    onClick={() =>
                                                        handleDelete(
                                                            notification
                                                        )
                                                    }
                                                    disabled={
                                                        isDeleting ||
                                                        actionLoading !==
                                                        null
                                                    }
                                                >
                                                    {isDeleting ? (
                                                        <Loader2
                                                            size={
                                                                14
                                                            }
                                                            className="spin"
                                                        />
                                                    ) : (
                                                        <Trash2
                                                            size={
                                                                14
                                                            }
                                                        />
                                                    )}
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }
                        )}
                    </div>
                )}
            </div>
        </AppShell>
    );
}