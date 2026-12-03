import { useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    Building2,
    CheckCircle2,
    Clock3,
    Package,
    RefreshCw,
    ShoppingBag,
    Users,
    XCircle,
} from "lucide-react";

import AppShell from "../components/AppShell";
import api from "../services/api";

function normalizeStatus(status) {
    return String(status || "")
        .trim()
        .toUpperCase();
}

function getUserRole(user) {
    return String(user?.role || "").toUpperCase();
}

function getUserId(user) {
    return user?.id ?? user?.userId;
}

function formatCurrency(value) {
    return `₹${Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    })}`;
}

export default function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadDashboard = async (silent = false) => {
        try {
            if (silent) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const requests = [
                api.get("/users"),
                api.get("/products"),
            ];

            const results = await Promise.allSettled(requests);

            const usersResult = results[0];
            const productsResult = results[1];

            if (usersResult.status === "fulfilled") {
                const data = Array.isArray(usersResult.value.data)
                    ? usersResult.value.data
                    : usersResult.value.data?.content || [];

                setUsers(data);
            }

            if (productsResult.status === "fulfilled") {
                const data = Array.isArray(productsResult.value.data)
                    ? productsResult.value.data
                    : productsResult.value.data?.content || [];

                setProducts(data);
            }

            /*
             * Orders are intentionally loaded separately.
             * Different existing backend versions may expose
             * different admin order endpoints.
             */
            try {
                const orderResponse = await api.get("/orders");

                const orderData = Array.isArray(orderResponse.data)
                    ? orderResponse.data
                    : orderResponse.data?.content || [];

                setOrders(orderData);
            } catch {
                setOrders([]);
            }

            if (
                usersResult.status === "rejected" &&
                productsResult.status === "rejected"
            ) {
                throw usersResult.reason;
            }
        } catch (err) {
            console.error("Failed to load admin dashboard:", err);

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to load admin dashboard."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const statistics = useMemo(() => {
        const retailers = users.filter(
            (user) => getUserRole(user) === "RETAILER"
        ).length;

        const wholesalers = users.filter(
            (user) => getUserRole(user) === "WHOLESALER"
        ).length;

        const admins = users.filter(
            (user) => getUserRole(user) === "ADMIN"
        ).length;

        const pendingOrders = orders.filter(
            (order) =>
                normalizeStatus(order.status) === "PENDING"
        ).length;

        const acceptedOrders = orders.filter(
            (order) =>
                normalizeStatus(order.status) === "ACCEPTED"
        ).length;

        const rejectedOrders = orders.filter(
            (order) =>
                normalizeStatus(order.status) === "REJECTED"
        ).length;

        const orderValue = orders.reduce(
            (total, order) =>
                total +
                Number(
                    order.totalAmount ||
                    Number(order.price || 0) *
                    Number(order.quantity || 0)
                ),
            0
        );

        const totalStock = products.reduce(
            (total, product) =>
                total + Number(product.quantity || 0),
            0
        );

        return {
            totalUsers: users.length,
            retailers,
            wholesalers,
            admins,
            totalProducts: products.length,
            totalStock,
            totalOrders: orders.length,
            pendingOrders,
            acceptedOrders,
            rejectedOrders,
            orderValue,
        };
    }, [users, products, orders]);

    return (
        <AppShell
            title="Admin Dashboard"
            subtitle="Monitor users, products and marketplace activity."
            actions={
                <button
                    className="btn btn-secondary"
                    onClick={() => loadDashboard(true)}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={15}
                        className={
                            refreshing ? "spin-icon" : ""
                        }
                    />

                    {refreshing
                        ? "Refreshing..."
                        : "Refresh"}
                </button>
            }
        >
            <div className="admin-page">

                {error && (
                    <div className="admin-alert admin-alert-error">
                        <AlertCircle size={17} />
                        <span>{error}</span>
                    </div>
                )}

                {loading ? (
                    <div className="admin-loading">
                        Loading dashboard...
                    </div>
                ) : (
                    <>
                        {/* Main Statistics */}

                        <section className="admin-stat-grid">

                            <div className="admin-stat-card">
                                <div className="admin-stat-icon">
                                    <Users size={19} />
                                </div>

                                <div>
                                    <span>Total Users</span>
                                    <strong>
                                        {statistics.totalUsers}
                                    </strong>
                                </div>
                            </div>

                            <div className="admin-stat-card">
                                <div className="admin-stat-icon">
                                    <Building2 size={19} />
                                </div>

                                <div>
                                    <span>Wholesalers</span>
                                    <strong>
                                        {statistics.wholesalers}
                                    </strong>
                                </div>
                            </div>

                            <div className="admin-stat-card">
                                <div className="admin-stat-icon">
                                    <ShoppingBag size={19} />
                                </div>

                                <div>
                                    <span>Retailers</span>
                                    <strong>
                                        {statistics.retailers}
                                    </strong>
                                </div>
                            </div>

                            <div className="admin-stat-card">
                                <div className="admin-stat-icon">
                                    <Package size={19} />
                                </div>

                                <div>
                                    <span>Total Products</span>
                                    <strong>
                                        {statistics.totalProducts}
                                    </strong>
                                </div>
                            </div>

                        </section>


                        {/* Marketplace Overview */}

                        <section className="admin-section">

                            <div className="admin-section-header">
                                <div>
                                    <h2>
                                        Marketplace Overview
                                    </h2>

                                    <p>
                                        Current activity across
                                        the platform.
                                    </p>
                                </div>
                            </div>

                            <div className="admin-overview-grid">

                                <div className="admin-overview-card">
                                    <Package size={18} />

                                    <div>
                                        <span>
                                            Available Stock
                                        </span>

                                        <strong>
                                            {statistics.totalStock.toLocaleString(
                                                "en-IN"
                                            )}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-overview-card">
                                    <ShoppingBag size={18} />

                                    <div>
                                        <span>
                                            Total Orders
                                        </span>

                                        <strong>
                                            {statistics.totalOrders}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-overview-card">
                                    <Clock3 size={18} />

                                    <div>
                                        <span>
                                            Pending Orders
                                        </span>

                                        <strong>
                                            {statistics.pendingOrders}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-overview-card">
                                    <CheckCircle2 size={18} />

                                    <div>
                                        <span>
                                            Accepted Orders
                                        </span>

                                        <strong>
                                            {statistics.acceptedOrders}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-overview-card">
                                    <XCircle size={18} />

                                    <div>
                                        <span>
                                            Rejected Orders
                                        </span>

                                        <strong>
                                            {statistics.rejectedOrders}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-overview-card">
                                    <ShoppingBag size={18} />

                                    <div>
                                        <span>
                                            Order Value
                                        </span>

                                        <strong>
                                            {formatCurrency(
                                                statistics.orderValue
                                            )}
                                        </strong>
                                    </div>
                                </div>

                            </div>
                        </section>


                        {/* User Breakdown */}

                        <section className="admin-section">

                            <div className="admin-section-header">
                                <div>
                                    <h2>
                                        User Breakdown
                                    </h2>

                                    <p>
                                        Accounts currently
                                        registered on BizConnect.
                                    </p>
                                </div>
                            </div>

                            <div className="admin-user-breakdown">

                                <div>
                                    <span>Retailers</span>
                                    <strong>
                                        {statistics.retailers}
                                    </strong>
                                </div>

                                <div>
                                    <span>Wholesalers</span>
                                    <strong>
                                        {statistics.wholesalers}
                                    </strong>
                                </div>

                                <div>
                                    <span>Administrators</span>
                                    <strong>
                                        {statistics.admins}
                                    </strong>
                                </div>

                            </div>
                        </section>

                    </>
                )}
            </div>
        </AppShell>
    );
}