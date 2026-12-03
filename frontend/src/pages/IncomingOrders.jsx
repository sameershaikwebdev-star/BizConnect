import { useEffect, useMemo, useState } from "react";

import {
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    Clock3,
    Loader2,
    Package,
    RefreshCw,
    XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import AppShell from "../components/AppShell";
import api from "../services/api";


/* =========================================================
   HELPERS
   ========================================================= */

function getUser() {

    try {

        return JSON.parse(
            localStorage.getItem(
                "bizconnectUser"
            ) || "null"
        );

    } catch {

        return null;

    }
}


function normalizeStatus(status) {

    return String(
        status || "PENDING"
    )
        .trim()
        .toUpperCase();

}


function formatStatus(status) {

    const normalized =
        normalizeStatus(status);


    return normalized
        .replaceAll("_", " ")
        .replace(
            /\b\w/g,
            (char) =>
                char.toUpperCase()
        );

}


function formatCurrency(value) {

    return new Intl.NumberFormat(
        "en-IN",
        {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }
    ).format(
        Number(value || 0)
    );

}


function getOrderId(order) {

    return (
        order?.orderId ??
        order?.id
    );

}


/* =========================================================
   PAGE
   ========================================================= */

export default function IncomingOrders() {

    const navigate =
        useNavigate();


    const user = getUser();


    const [orders, setOrders] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [actionLoading, setActionLoading] =
        useState(null);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    const [filter, setFilter] =
        useState("ALL");


    /* =====================================================
       LOAD ORDERS
    ===================================================== */

    const loadOrders = async () => {

        if (!user?.id) {

            setError(
                "Wholesaler session not found."
            );

            setLoading(false);

            return;
        }


        setLoading(true);

        setError("");


        try {

            const response =
                await api.get(
                    `/orders/incoming?supplierId=${user.id}`
                );


            const data =
                Array.isArray(
                    response.data
                )
                    ? response.data
                    : [];


            setOrders(data);

        } catch (err) {

            console.error(
                "Failed to load incoming orders:",
                err
            );


            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to load incoming orders."
            );

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        loadOrders();

    }, []);


    /* =====================================================
       FILTER
    ===================================================== */

    const filteredOrders =
        useMemo(() => {

            if (filter === "ALL") {
                return orders;
            }


            return orders.filter(
                (order) =>
                    normalizeStatus(
                        order.status
                    ) === filter
            );

        }, [orders, filter]);


    /* =====================================================
       COUNTS
    ===================================================== */

    const pendingCount =
        orders.filter(
            (order) =>
                normalizeStatus(
                    order.status
                ) === "PENDING"
        ).length;


    const acceptedCount =
        orders.filter(
            (order) =>
                normalizeStatus(
                    order.status
                ) === "ACCEPTED"
        ).length;


    const rejectedCount =
        orders.filter(
            (order) =>
                normalizeStatus(
                    order.status
                ) === "REJECTED"
        ).length;


    const totalOrderValue =
        orders.reduce(
            (total, order) =>
                total +
                Number(
                    order.totalAmount ??
                    Number(
                        order.price || 0
                    ) *
                    Number(
                        order.quantity || 0
                    )
                ),
            0
        );


    /* =====================================================
       ACCEPT
    ===================================================== */

    const handleAccept =
        async (order) => {

            const orderId =
                getOrderId(order);


            if (!orderId) {

                setError(
                    "Order ID is missing."
                );

                return;
            }


            setActionLoading(
                `accept-${orderId}`
            );

            setError("");

            setSuccess("");


            try {

                await api.put(
                    `/orders/${orderId}/accept`
                );


                setSuccess(
                    `Order #${orderId} accepted successfully.`
                );


                await loadOrders();

            } catch (err) {

                console.error(
                    "Failed to accept order:",
                    err
                );


                setError(
                    err?.response?.data?.message ||
                    err?.response?.data?.error ||
                    "Unable to accept the order."
                );

            } finally {

                setActionLoading(null);

            }

        };


    /* =====================================================
       REJECT
    ===================================================== */

    const handleReject =
        async (order) => {

            const orderId =
                getOrderId(order);


            if (!orderId) {

                setError(
                    "Order ID is missing."
                );

                return;
            }


            const confirmed =
                window.confirm(
                    `Reject order #${orderId}?\n\nThis action cannot be undone.`
                );


            if (!confirmed) {
                return;
            }


            setActionLoading(
                `reject-${orderId}`
            );

            setError("");

            setSuccess("");


            try {

                await api.put(
                    `/orders/${orderId}/reject`
                );


                setSuccess(
                    `Order #${orderId} rejected successfully.`
                );


                await loadOrders();

            } catch (err) {

                console.error(
                    "Failed to reject order:",
                    err
                );


                setError(
                    err?.response?.data?.message ||
                    err?.response?.data?.error ||
                    "Unable to reject the order."
                );

            } finally {

                setActionLoading(null);

            }

        };


    /* =====================================================
       OPEN ORDER DETAILS
    ===================================================== */

    const openOrderDetails =
        (order) => {

            const orderId =
                getOrderId(order);


            if (!orderId) {

                setError(
                    "Unable to open order details because the order ID is missing."
                );

                return;
            }


            navigate(
                `/wholesaler/orders/${orderId}`
            );

        };


    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <AppShell>

            <div className="page-container incoming-orders-page">

                {/* =================================================
                    HEADER
                ================================================= */}

                <div className="orders-page-header">

                    <div>

                        <div className="eyebrow">
                            WHOLESALER PORTAL
                        </div>

                        <h1>
                            Incoming Orders
                        </h1>

                        <p>
                            Review and manage
                            orders received
                            from retailers.
                        </p>

                    </div>


                    <button
                        className="refresh-btn"
                        onClick={
                            loadOrders
                        }
                        disabled={
                            loading ||
                            actionLoading !== null
                        }
                    >

                        <RefreshCw
                            size={16}
                            className={
                                loading
                                    ? "spin"
                                    : ""
                            }
                        />

                        Refresh

                    </button>

                </div>


                {/* =================================================
                    ALERTS
                ================================================= */}

                {error && (

                    <div className="cart-alert cart-alert-error">

                        <AlertCircle
                            size={18}
                        />

                        <span>
                            {error}
                        </span>

                    </div>

                )}


                {success && (

                    <div className="cart-alert cart-alert-success">

                        <CheckCircle2
                            size={18}
                        />

                        <span>
                            {success}
                        </span>

                    </div>

                )}


                {/* =================================================
                    SUMMARY
                ================================================= */}

                <div className="orders-summary-grid">

                    <div className="orders-summary-card">

                        <div className="orders-summary-icon">
                            <Package size={20} />
                        </div>

                        <div>

                            <span>
                                Total Orders
                            </span>

                            <strong>
                                {orders.length}
                            </strong>

                        </div>

                    </div>


                    <div className="orders-summary-card">

                        <div className="orders-summary-icon pending">
                            <Clock3 size={20} />
                        </div>

                        <div>

                            <span>
                                Pending
                            </span>

                            <strong>
                                {pendingCount}
                            </strong>

                        </div>

                    </div>


                    <div className="orders-summary-card">

                        <div className="orders-summary-icon accepted">
                            <CheckCircle2
                                size={20}
                            />
                        </div>

                        <div>

                            <span>
                                Accepted
                            </span>

                            <strong>
                                {acceptedCount}
                            </strong>

                        </div>

                    </div>


                    <div className="orders-summary-card">

                        <div className="orders-summary-icon rejected">
                            <XCircle size={20} />
                        </div>

                        <div>

                            <span>
                                Rejected
                            </span>

                            <strong>
                                {rejectedCount}
                            </strong>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    TOTAL VALUE
                ================================================= */}

                <div className="orders-value-banner">

                    <div>

                        <span>
                            Total Order Value
                        </span>

                        <strong>
                            {formatCurrency(
                                totalOrderValue
                            )}
                        </strong>

                    </div>

                </div>


                {/* =================================================
                    FILTERS
                ================================================= */}

                <div className="orders-filter-bar">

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
                                    filter === value
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    setFilter(
                                        value
                                    )
                                }
                            >

                                {label}

                                <span>
                                    {value ===
                                    "ALL"
                                        ? orders.length
                                        : orders.filter(
                                            (
                                                order
                                            ) =>
                                                normalizeStatus(
                                                    order.status
                                                ) ===
                                                value
                                        ).length}
                                </span>

                            </button>

                        )
                    )}

                </div>


                {/* =================================================
                    ORDERS
                ================================================= */}

                {loading ? (

                    <div className="orders-loading">

                        <Loader2
                            size={30}
                            className="spin"
                        />

                        <p>
                            Loading incoming
                            orders...
                        </p>

                    </div>

                ) : filteredOrders.length ===
                0 ? (

                    <div className="orders-empty">

                        <div className="orders-empty-icon">
                            <Package size={38} />
                        </div>

                        <h2>
                            {orders.length === 0
                                ? "No incoming orders"
                                : "No matching orders"}
                        </h2>

                        <p>
                            {orders.length === 0
                                ? "Orders placed by retailers will appear here."
                                : "Try selecting a different order status."}
                        </p>

                    </div>

                ) : (

                    <>
                        {/* =================================================
                            DESKTOP
                        ================================================= */}

                        <div className="orders-table-card">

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
                                            Retailer
                                        </th>

                                        <th>
                                            Quantity
                                        </th>

                                        <th>
                                            Total
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        <th>
                                            Actions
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


                                            const total =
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

                                                        <strong>
                                                            #
                                                            {
                                                                orderId
                                                            }
                                                        </strong>

                                                    </td>


                                                    <td>

                                                        <div className="order-product-cell">

                                                            <div className="order-product-icon">

                                                                <Package
                                                                    size={
                                                                        17
                                                                    }
                                                                />

                                                            </div>

                                                            <div>

                                                                <strong>
                                                                    {
                                                                        order.productName ||
                                                                        order.product
                                                                            ?.name ||
                                                                        "Product"
                                                                    }
                                                                </strong>

                                                                {order.category && (

                                                                    <span>
                                                                            {
                                                                                order.category
                                                                            }
                                                                        </span>

                                                                )}

                                                            </div>

                                                        </div>

                                                    </td>


                                                    <td>
                                                        {
                                                            order.retailerName ||
                                                            order.retailer
                                                                ?.name ||
                                                            "Retailer"
                                                        }
                                                    </td>


                                                    <td>

                                                        <strong>
                                                            {
                                                                order.quantity ||
                                                                0
                                                            }
                                                        </strong>

                                                    </td>


                                                    <td>

                                                        <strong>
                                                            {formatCurrency(
                                                                total
                                                            )}
                                                        </strong>

                                                    </td>


                                                    <td>

                                                            <span
                                                                className={`order-status status-${status.toLowerCase()}`}
                                                            >
                                                                {formatStatus(
                                                                    status
                                                                )}
                                                            </span>

                                                    </td>


                                                    <td>

                                                        <div className="order-actions">

                                                            {/* VIEW */}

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
                                                                    size={
                                                                        13
                                                                    }
                                                                />

                                                            </button>


                                                            {/* ACCEPT / REJECT */}

                                                            {status ===
                                                            "PENDING" ? (

                                                                <>

                                                                    <button
                                                                        className="accept-order-btn"
                                                                        onClick={() =>
                                                                            handleAccept(
                                                                                order
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            actionLoading !==
                                                                            null
                                                                        }
                                                                    >

                                                                        {actionLoading ===
                                                                        `accept-${orderId}` ? (
                                                                            <Loader2
                                                                                size={
                                                                                    15
                                                                                }
                                                                                className="spin"
                                                                            />
                                                                        ) : (
                                                                            <CheckCircle2
                                                                                size={
                                                                                    15
                                                                                }
                                                                            />
                                                                        )}

                                                                        Accept

                                                                    </button>


                                                                    <button
                                                                        className="reject-order-btn"
                                                                        onClick={() =>
                                                                            handleReject(
                                                                                order
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            actionLoading !==
                                                                            null
                                                                        }
                                                                    >

                                                                        {actionLoading ===
                                                                        `reject-${orderId}` ? (
                                                                            <Loader2
                                                                                size={
                                                                                    15
                                                                                }
                                                                                className="spin"
                                                                            />
                                                                        ) : (
                                                                            <XCircle
                                                                                size={
                                                                                    15
                                                                                }
                                                                            />
                                                                        )}

                                                                        Reject

                                                                    </button>

                                                                </>

                                                            ) : (

                                                                <span className="no-action">
                                                                        —
                                                                    </span>

                                                            )}

                                                        </div>

                                                    </td>

                                                </tr>

                                            );

                                        }
                                    )}

                                    </tbody>

                                </table>

                            </div>

                        </div>


                        {/* =================================================
                            MOBILE
                        ================================================= */}

                        <div className="incoming-orders-mobile">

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


                                    const total =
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

                                        <div
                                            className="incoming-order-card"
                                            key={
                                                orderId
                                            }
                                        >

                                            <div className="incoming-order-card-header">

                                                <div>

                                                    <span>
                                                        ORDER
                                                    </span>

                                                    <strong>
                                                        #
                                                        {
                                                            orderId
                                                        }
                                                    </strong>

                                                </div>


                                                <span
                                                    className={`order-status status-${status.toLowerCase()}`}
                                                >
                                                    {formatStatus(
                                                        status
                                                    )}
                                                </span>

                                            </div>


                                            <div className="incoming-order-product">

                                                <div className="order-product-icon">

                                                    <Package
                                                        size={
                                                            19
                                                        }
                                                    />

                                                </div>


                                                <div>

                                                    <strong>
                                                        {
                                                            order.productName ||
                                                            order.product
                                                                ?.name ||
                                                            "Product"
                                                        }
                                                    </strong>

                                                    <span>
                                                        Retailer:{" "}
                                                        {
                                                            order.retailerName ||
                                                            order.retailer
                                                                ?.name ||
                                                            "Retailer"
                                                        }
                                                    </span>

                                                </div>

                                            </div>


                                            <div className="incoming-order-details">

                                                <div>

                                                    <span>
                                                        Quantity
                                                    </span>

                                                    <strong>
                                                        {
                                                            order.quantity ||
                                                            0
                                                        }
                                                    </strong>

                                                </div>


                                                <div>

                                                    <span>
                                                        Total
                                                    </span>

                                                    <strong>
                                                        {formatCurrency(
                                                            total
                                                        )}
                                                    </strong>

                                                </div>

                                            </div>


                                            {/* MOBILE VIEW BUTTON */}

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
                                                    size={
                                                        14
                                                    }
                                                />

                                            </button>


                                            {/* MOBILE ACTIONS */}

                                            {status ===
                                                "PENDING" && (

                                                    <div className="incoming-mobile-actions">

                                                        <button
                                                            className="accept-order-btn"
                                                            onClick={() =>
                                                                handleAccept(
                                                                    order
                                                                )
                                                            }
                                                            disabled={
                                                                actionLoading !==
                                                                null
                                                            }
                                                        >

                                                            {actionLoading ===
                                                            `accept-${orderId}` ? (
                                                                <Loader2
                                                                    size={
                                                                        16
                                                                    }
                                                                    className="spin"
                                                                />
                                                            ) : (
                                                                <CheckCircle2
                                                                    size={
                                                                        16
                                                                    }
                                                                />
                                                            )}

                                                            Accept

                                                        </button>


                                                        <button
                                                            className="reject-order-btn"
                                                            onClick={() =>
                                                                handleReject(
                                                                    order
                                                                )
                                                            }
                                                            disabled={
                                                                actionLoading !==
                                                                null
                                                            }
                                                        >

                                                            {actionLoading ===
                                                            `reject-${orderId}` ? (
                                                                <Loader2
                                                                    size={
                                                                        16
                                                                    }
                                                                    className="spin"
                                                                />
                                                            ) : (
                                                                <XCircle
                                                                    size={
                                                                        16
                                                                    }
                                                                />
                                                            )}

                                                            Reject

                                                        </button>

                                                    </div>

                                                )}

                                        </div>

                                    );

                                }
                            )}

                        </div>

                    </>

                )}

            </div>

        </AppShell>

    );

}