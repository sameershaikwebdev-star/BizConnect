import { useCallback, useEffect, useMemo, useState } from "react";

import {
    AlertCircle,
    ArrowRight,
    CalendarDays,
    Clock3,
    Package,
    RefreshCw,
    ShoppingBag,
    Truck,
    XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import AppShell from "../components/AppShell";
import api from "../services/api";


/* =========================================================
   HELPERS
   ========================================================= */

function normalizeStatus(status) {
    return String(status || "PENDING")
        .trim()
        .toUpperCase();
}


function formatStatus(status) {
    const normalized = normalizeStatus(status);

    switch (normalized) {
        case "PENDING":
            return "Pending";

        case "ACCEPTED":
            return "Accepted";

        case "REJECTED":
            return "Rejected";

        case "PROCESSING":
            return "Processing";

        case "SHIPPED":
            return "Shipped";

        case "DELIVERED":
            return "Delivered";

        case "CANCELLED":
        case "CANCELED":
            return "Cancelled";

        default:
            return normalized
                .toLowerCase()
                .replace(/_/g, " ")
                .replace(/\b\w/g, (char) =>
                    char.toUpperCase()
                );
    }
}


function getStatusIcon(status) {
    const normalized = normalizeStatus(status);

    switch (normalized) {
        case "ACCEPTED":
        case "DELIVERED":
            return <Package size={14} />;

        case "SHIPPED":
            return <Truck size={14} />;

        case "REJECTED":
        case "CANCELLED":
        case "CANCELED":
            return <XCircle size={14} />;

        default:
            return <Clock3 size={14} />;
    }
}


function formatDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}


function formatCurrency(value) {
    return `₹${Number(value || 0).toLocaleString(
        "en-IN",
        {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }
    )}`;
}


function getOrderId(order) {
    return order?.orderId ?? order?.id;
}


/* =========================================================
   PAGE
   ========================================================= */

export default function MyOrders() {

    const navigate = useNavigate();


    const [orders, setOrders] = useState([]);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [error, setError] =
        useState("");

    const [statusFilter, setStatusFilter] =
        useState("ALL");


    /* =====================================================
       USER
       ===================================================== */

    const user = useMemo(() => {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "bizconnectUser"
                )
            );

        } catch {

            return null;

        }

    }, []);


    /* =====================================================
       LOAD ORDERS
       ===================================================== */

    const loadOrders = useCallback(
        async (silent = false) => {

            if (!user?.id) {

                navigate("/login", {
                    replace: true,
                });

                return;
            }


            try {

                if (silent) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }


                setError("");


                const response =
                    await api.get(
                        `/orders/my?retailerId=${user.id}`
                    );


                const data =
                    Array.isArray(
                        response.data
                    )
                        ? response.data
                        : response.data?.content ||
                        [];


                setOrders(data);

            } catch (err) {

                console.error(
                    "Failed to load orders:",
                    err
                );


                setError(
                    err?.response?.data?.message ||
                    err?.response?.data?.error ||
                    "Unable to load your orders."
                );

            } finally {

                setLoading(false);

                setRefreshing(false);

            }

        },
        [navigate, user?.id]
    );


    useEffect(() => {

        loadOrders();

    }, [loadOrders]);


    /* =====================================================
       COUNTS
       ===================================================== */

    const counts = useMemo(() => {

        const result = {
            ALL: orders.length,
            PENDING: 0,
            ACCEPTED: 0,
            REJECTED: 0,
        };


        orders.forEach((order) => {

            const status =
                normalizeStatus(
                    order.status
                );


            if (status in result) {
                result[status] += 1;
            }

        });


        return result;

    }, [orders]);


    /* =====================================================
       FILTER
       ===================================================== */

    const filteredOrders = useMemo(() => {

        if (statusFilter === "ALL") {
            return orders;
        }


        return orders.filter(
            (order) =>
                normalizeStatus(
                    order.status
                ) === statusFilter
        );

    }, [orders, statusFilter]);


    /* =====================================================
       OPEN ORDER DETAILS
       ===================================================== */

    const openOrderDetails = (order) => {

        const orderId =
            getOrderId(order);


        if (!orderId) {

            setError(
                "Unable to open order details because the order ID is missing."
            );

            return;
        }


        navigate(
            `/orders/${orderId}`
        );

    };


    /* =====================================================
       RENDER
       ===================================================== */

    return (
        <AppShell
            title="My Orders"
            subtitle="Track your wholesale orders and supplier responses."
            actions={
                <button
                    className="btn btn-secondary"
                    onClick={() =>
                        loadOrders(true)
                    }
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={15}
                        className={
                            refreshing
                                ? "spin-icon"
                                : ""
                        }
                    />

                    {refreshing
                        ? "Refreshing..."
                        : "Refresh"}
                </button>
            }
        >

            {/* =================================================
                SUMMARY
            ================================================= */}

            <section className="order-summary-grid">

                <div className="order-summary-card">

                    <div className="order-summary-icon">
                        <ShoppingBag size={18} />
                    </div>

                    <div>
                        <span>
                            Total orders
                        </span>

                        <strong>
                            {counts.ALL}
                        </strong>
                    </div>

                </div>


                <div className="order-summary-card">

                    <div className="order-summary-icon pending">
                        <Clock3 size={18} />
                    </div>

                    <div>
                        <span>
                            Pending
                        </span>

                        <strong>
                            {counts.PENDING}
                        </strong>
                    </div>

                </div>


                <div className="order-summary-card">

                    <div className="order-summary-icon accepted">
                        <Package size={18} />
                    </div>

                    <div>
                        <span>
                            Accepted
                        </span>

                        <strong>
                            {counts.ACCEPTED}
                        </strong>
                    </div>

                </div>


                <div className="order-summary-card">

                    <div className="order-summary-icon rejected">
                        <XCircle size={18} />
                    </div>

                    <div>
                        <span>
                            Rejected
                        </span>

                        <strong>
                            {counts.REJECTED}
                        </strong>
                    </div>

                </div>

            </section>


            {/* =================================================
                FILTER TABS
            ================================================= */}

            <section className="order-filter-tabs">

                {[
                    ["ALL", "All"],
                    ["PENDING", "Pending"],
                    ["ACCEPTED", "Accepted"],
                    ["REJECTED", "Rejected"],
                ].map(
                    ([value, label]) => (

                        <button
                            key={value}
                            className={
                                statusFilter === value
                                    ? "order-filter-tab active"
                                    : "order-filter-tab"
                            }
                            onClick={() =>
                                setStatusFilter(
                                    value
                                )
                            }
                        >
                            {label}

                            <span>
                                {counts[value]}
                            </span>

                        </button>

                    )
                )}

            </section>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

                <div className="orders-error">

                    <AlertCircle size={17} />

                    <span>
                        {error}
                    </span>

                    <button
                        className="btn btn-secondary"
                        onClick={() =>
                            loadOrders()
                        }
                    >
                        Retry
                    </button>

                </div>

            )}


            {/* =================================================
                LOADING
            ================================================= */}

            {loading ? (

                <div className="orders-table-card">

                    <div className="orders-loading">

                        {Array.from({
                            length: 6,
                        }).map(
                            (_, index) => (

                                <div
                                    className="order-loading-row"
                                    key={index}
                                >
                                    <div />
                                    <div />
                                    <div />
                                    <div />
                                    <div />
                                </div>

                            )
                        )}

                    </div>

                </div>

            ) : filteredOrders.length === 0 ? (

                <div className="orders-empty">

                    <div className="orders-empty-icon">
                        <ShoppingBag size={28} />
                    </div>

                    <h3>
                        {orders.length === 0
                            ? "No orders yet"
                            : "No orders match this filter"}
                    </h3>

                    <p>
                        {orders.length === 0
                            ? "Your wholesale orders will appear here after checkout."
                            : "Try another order status filter."}
                    </p>


                    {orders.length === 0 && (

                        <button
                            className="btn btn-primary"
                            onClick={() =>
                                navigate(
                                    "/products"
                                )
                            }
                        >
                            Browse products
                        </button>

                    )}

                </div>

            ) : (

                <div className="orders-table-card">

                    {/* =================================================
                        DESKTOP
                    ================================================= */}

                    <div className="orders-table-wrapper">

                        <table className="orders-table">

                            <thead>

                            <tr>

                                <th>
                                    Order
                                </th>

                                <th>
                                    Product
                                </th>

                                <th>
                                    Supplier
                                </th>

                                <th>
                                    Quantity
                                </th>

                                <th>
                                    Amount
                                </th>

                                <th>
                                    Date
                                </th>

                                <th>
                                    Status
                                </th>

                                <th>
                                    Details
                                </th>

                            </tr>

                            </thead>


                            <tbody>

                            {filteredOrders.map(
                                (order) => {

                                    const orderId =
                                        getOrderId(
                                            order
                                        );


                                    const status =
                                        normalizeStatus(
                                            order.status
                                        );


                                    const amount =
                                        order.totalAmount ??
                                        Number(
                                            order.price ||
                                            0
                                        ) *
                                        Number(
                                            order.quantity ||
                                            0
                                        );


                                    return (

                                        <tr
                                            key={
                                                orderId
                                            }
                                        >

                                            <td>

                                                <div className="order-id-cell">

                                                        <span className="order-id">
                                                            #
                                                            {
                                                                orderId
                                                            }
                                                        </span>

                                                    <span className="order-product-mobile">
                                                            {
                                                                order.productName
                                                            }
                                                        </span>

                                                </div>

                                            </td>


                                            <td>

                                                <strong>
                                                    {
                                                        order.productName ||
                                                        "Product"
                                                    }
                                                </strong>

                                            </td>


                                            <td>
                                                {
                                                    order.supplierName ||
                                                    order.businessName ||
                                                    "—"
                                                }
                                            </td>


                                            <td>
                                                {
                                                    order.quantity ||
                                                    0
                                                }
                                            </td>


                                            <td>

                                                <strong>
                                                    {formatCurrency(
                                                        amount
                                                    )}
                                                </strong>

                                            </td>


                                            <td>

                                                    <span className="order-date">

                                                        <CalendarDays
                                                            size={13}
                                                        />

                                                        {formatDate(
                                                            order.createdAt
                                                        )}

                                                    </span>

                                            </td>


                                            <td>

                                                    <span
                                                        className={`order-status-badge status-${status.toLowerCase()}`}
                                                    >

                                                        {getStatusIcon(
                                                            status
                                                        )}

                                                        {formatStatus(
                                                            status
                                                        )}

                                                    </span>

                                            </td>


                                            <td>

                                                <button
                                                    className="order-view-button"
                                                    onClick={() =>
                                                        openOrderDetails(
                                                            order
                                                        )
                                                    }
                                                >

                                                    View

                                                    <ArrowRight
                                                        size={13}
                                                    />

                                                </button>

                                            </td>

                                        </tr>

                                    );

                                }
                            )}

                            </tbody>

                        </table>

                    </div>


                    {/* =================================================
                        MOBILE
                    ================================================= */}

                    <div className="orders-mobile-list">

                        {filteredOrders.map(
                            (order) => {

                                const orderId =
                                    getOrderId(
                                        order
                                    );


                                const status =
                                    normalizeStatus(
                                        order.status
                                    );


                                const amount =
                                    order.totalAmount ??
                                    Number(
                                        order.price ||
                                        0
                                    ) *
                                    Number(
                                        order.quantity ||
                                        0
                                    );


                                return (

                                    <article
                                        className="order-mobile-card"
                                        key={`mobile-${orderId}`}
                                    >

                                        <div className="order-mobile-top">

                                            <strong>
                                                #
                                                {orderId}
                                            </strong>

                                            <span
                                                className={`order-status-badge status-${status.toLowerCase()}`}
                                            >

                                                {getStatusIcon(
                                                    status
                                                )}

                                                {formatStatus(
                                                    status
                                                )}

                                            </span>

                                        </div>


                                        <h3>
                                            {
                                                order.productName ||
                                                "Product"
                                            }
                                        </h3>


                                        <p>
                                            {
                                                order.supplierName ||
                                                order.businessName ||
                                                "Supplier"
                                            }
                                        </p>


                                        <div className="order-mobile-meta">

                                            <span>
                                                Qty:{" "}
                                                <strong>
                                                    {
                                                        order.quantity
                                                    }
                                                </strong>
                                            </span>

                                            <span>
                                                {formatCurrency(
                                                    amount
                                                )}
                                            </span>

                                        </div>


                                        <div className="order-mobile-date">

                                            <CalendarDays
                                                size={13}
                                            />

                                            {formatDate(
                                                order.createdAt
                                            )}

                                        </div>


                                        <button
                                            className="order-view-button order-mobile-view-button"
                                            onClick={() =>
                                                openOrderDetails(
                                                    order
                                                )
                                            }
                                        >

                                            View order details

                                            <ArrowRight
                                                size={14}
                                            />

                                        </button>

                                    </article>

                                );

                            }
                        )}

                    </div>

                </div>

            )}

        </AppShell>
    );
}