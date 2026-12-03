import { useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    Check,
    CheckCircle2,
    Clock3,
    Package,
    XCircle,
    RefreshCw,
    User,
    Store,
    CalendarDays,
    Hash,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import AppShell from "../components/AppShell";
import api from "../services/api";


function getUser() {
    try {
        return JSON.parse(
            localStorage.getItem("bizconnectUser")
        );
    } catch {
        return null;
    }
}


function normalizeStatus(status) {
    return String(status || "")
        .toUpperCase()
        .replace(/\s+/g, "_");
}


function formatStatus(status) {
    const normalized = normalizeStatus(status);

    return normalized
        .replace(/_/g, " ")
        .replace(
            /\w\S*/g,
            (word) =>
                word.charAt(0).toUpperCase() +
                word.slice(1).toLowerCase()
        );
}


function formatCurrency(value) {
    return `₹${Number(value || 0).toLocaleString(
        "en-IN",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }
    )}`;
}


function formatDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}


function StatusIcon({ status }) {
    const normalized = normalizeStatus(status);

    if (normalized === "ACCEPTED") {
        return <CheckCircle2 size={20} />;
    }

    if (normalized === "REJECTED") {
        return <XCircle size={20} />;
    }

    return <Clock3 size={20} />;
}


function TrackingTimeline({ status }) {
    const normalized = normalizeStatus(status);

    const isAccepted =
        normalized === "ACCEPTED";

    const isRejected =
        normalized === "REJECTED";

    return (
        <div className="order-tracking">

            <div className="order-tracking-title">
                Order Tracking
            </div>

            <div className="tracking-line" />

            <div
                className={`tracking-step ${
                    normalized
                        ? "completed"
                        : ""
                }`}
            >
                <div className="tracking-icon">
                    <Check size={16} />
                </div>

                <div>
                    <strong>
                        Order Placed
                    </strong>

                    <span>
                        Your order has been submitted.
                    </span>
                </div>
            </div>


            <div
                className={`tracking-step ${
                    isAccepted || isRejected
                        ? "completed"
                        : "active"
                }`}
            >
                <div className="tracking-icon">
                    {isRejected ? (
                        <XCircle size={16} />
                    ) : (
                        <Clock3 size={16} />
                    )}
                </div>

                <div>
                    <strong>
                        Supplier Review
                    </strong>

                    <span>
                        {isRejected
                            ? "Supplier rejected the order."
                            : isAccepted
                                ? "Supplier accepted the order."
                                : "Waiting for supplier decision."}
                    </span>
                </div>
            </div>


            <div
                className={`tracking-step ${
                    isAccepted
                        ? "completed"
                        : "upcoming"
                }`}
            >
                <div className="tracking-icon">
                    {isAccepted ? (
                        <CheckCircle2
                            size={16}
                        />
                    ) : (
                        <Package size={16} />
                    )}
                </div>

                <div>
                    <strong>
                        Order Confirmed
                    </strong>

                    <span>
                        {isAccepted
                            ? "The supplier has confirmed your order."
                            : isRejected
                                ? "This order was not confirmed."
                                : "Available after supplier acceptance."}
                    </span>
                </div>
            </div>

        </div>
    );
}


export default function OrderDetails() {

    const navigate = useNavigate();

    const { orderId } = useParams();

    const user = useMemo(
        () => getUser(),
        []
    );


    const [order, setOrder] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    const loadOrder = async () => {

        if (!user?.id) {
            navigate("/login");
            return;
        }

        setLoading(true);
        setError("");

        try {

            const isWholesaler =
                user.role === "WHOLESALER";


            const endpoint =
                isWholesaler
                    ? `/orders/incoming?supplierId=${user.id}`
                    : `/orders/my?retailerId=${user.id}`;


            const response =
                await api.get(endpoint);


            const orders =
                Array.isArray(
                    response.data
                )
                    ? response.data
                    : [];


            const found =
                orders.find(
                    (item) =>
                        String(
                            item.orderId ??
                            item.id
                        ) ===
                        String(orderId)
                );


            if (!found) {

                setError(
                    "Order not found."
                );

                setOrder(null);

                return;
            }


            setOrder(found);

        } catch (err) {

            console.error(
                "Failed to load order:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Unable to load order details."
            );

        } finally {

            setLoading(false);
        }
    };


    useEffect(() => {
        loadOrder();
    }, [orderId]);


    if (loading) {

        return (
            <AppShell
                title="Order Details"
                subtitle="Loading order information..."
            >
                <div className="order-details-loading">
                    <RefreshCw
                        size={22}
                        className="spin"
                    />

                    Loading order...
                </div>
            </AppShell>
        );
    }


    if (error || !order) {

        return (
            <AppShell
                title="Order Details"
                subtitle="Order information"
            >
                <div className="order-details-error">

                    <XCircle size={32} />

                    <h2>
                        {error ||
                            "Order not found"}
                    </h2>

                    <button
                        className="btn btn-primary"
                        onClick={() =>
                            navigate(
                                user?.role ===
                                "WHOLESALER"
                                    ? "/wholesaler/orders"
                                    : "/orders"
                            )
                        }
                    >
                        <ArrowLeft size={16} />

                        Back to orders
                    </button>

                </div>
            </AppShell>
        );
    }


    const normalizedStatus =
        normalizeStatus(
            order.status
        );


    const isWholesaler =
        user?.role ===
        "WHOLESALER";


    return (
        <AppShell
            title="Order Details"
            subtitle={`Order #${order.orderId}`}
        >

            <div className="order-details-page">

                {/* HEADER */}

                <div className="order-details-header">

                    <div>

                        <button
                            className="order-back-button"
                            onClick={() =>
                                navigate(
                                    isWholesaler
                                        ? "/wholesaler/orders"
                                        : "/orders"
                                )
                            }
                        >
                            <ArrowLeft
                                size={16}
                            />

                            Back to orders
                        </button>


                        <div className="eyebrow">
                            {isWholesaler
                                ? "WHOLESALER ORDER"
                                : "RETAILER ORDER"}
                        </div>


                        <h1>
                            Order #
                            {order.orderId}
                        </h1>


                        <p>
                            Placed on{" "}
                            {formatDate(
                                order.createdAt
                            )}
                        </p>

                    </div>


                    <div
                        className={`order-status-large status-${normalizedStatus.toLowerCase()}`}
                    >
                        <StatusIcon
                            status={
                                order.status
                            }
                        />

                        {formatStatus(
                            order.status
                        )}
                    </div>

                </div>


                {/* MAIN GRID */}

                <div className="order-details-grid">

                    {/* PRODUCT */}

                    <section className="order-details-card">

                        <div className="order-details-card-header">
                            <Package
                                size={19}
                            />

                            <h2>
                                Product
                            </h2>
                        </div>


                        <div className="order-product">

                            <div className="order-product-icon">
                                <Package
                                    size={30}
                                />
                            </div>


                            <div>

                                <h3>
                                    {
                                        order.productName ||
                                        "Product"
                                    }
                                </h3>

                                <p>
                                    Wholesale
                                    product
                                </p>

                            </div>

                        </div>


                        <div className="order-info-grid">

                            <div className="order-info-item">

                                <span>
                                    Quantity
                                </span>

                                <strong>
                                    {
                                        order.quantity ??
                                        "—"
                                    }{" "}
                                    units
                                </strong>

                            </div>


                            <div className="order-info-item">

                                <span>
                                    Unit Price
                                </span>

                                <strong>
                                    {formatCurrency(
                                        order.price
                                    )}
                                </strong>

                            </div>


                            <div className="order-info-item">

                                <span>
                                    Total Amount
                                </span>

                                <strong className="order-total-value">
                                    {formatCurrency(
                                        order.totalAmount
                                    )}
                                </strong>

                            </div>


                            <div className="order-info-item">

                                <span>
                                    Order ID
                                </span>

                                <strong>
                                    #
                                    {
                                        order.orderId
                                    }
                                </strong>

                            </div>

                        </div>

                    </section>


                    {/* PEOPLE */}

                    <section className="order-details-card">

                        <div className="order-details-card-header">
                            <User
                                size={19}
                            />

                            <h2>
                                Parties
                            </h2>
                        </div>


                        <div className="party-card">

                            <div className="party-icon">
                                <User
                                    size={20}
                                />
                            </div>

                            <div>

                                <span>
                                    Retailer
                                </span>

                                <strong>
                                    {
                                        order.retailerName ||
                                        "—"
                                    }
                                </strong>

                            </div>

                        </div>


                        <div className="party-card">

                            <div className="party-icon">
                                <Store
                                    size={20}
                                />
                            </div>

                            <div>

                                <span>
                                    Supplier
                                </span>

                                <strong>
                                    {
                                        order.supplierName ||
                                        "—"
                                    }
                                </strong>

                            </div>

                        </div>


                        <div className="party-card">

                            <div className="party-icon">
                                <CalendarDays
                                    size={20}
                                />
                            </div>

                            <div>

                                <span>
                                    Created
                                </span>

                                <strong>
                                    {formatDate(
                                        order.createdAt
                                    )}
                                </strong>

                            </div>

                        </div>

                    </section>


                    {/* TRACKING */}

                    <section className="order-details-card order-tracking-card">

                        <TrackingTimeline
                            status={
                                order.status
                            }
                        />

                    </section>


                    {/* SUMMARY */}

                    <section className="order-details-card order-summary-detail">

                        <div className="order-details-card-header">

                            <Hash
                                size={19}
                            />

                            <h2>
                                Order Summary
                            </h2>

                        </div>


                        <div className="detail-summary-row">

                            <span>
                                Product
                            </span>

                            <strong>
                                {
                                    order.productName ||
                                    "—"
                                }
                            </strong>

                        </div>


                        <div className="detail-summary-row">

                            <span>
                                Quantity
                            </span>

                            <strong>
                                {
                                    order.quantity ??
                                    "—"
                                }
                            </strong>

                        </div>


                        <div className="detail-summary-row">

                            <span>
                                Unit Price
                            </span>

                            <strong>
                                {formatCurrency(
                                    order.price
                                )}
                            </strong>

                        </div>


                        <div className="detail-summary-divider" />


                        <div className="detail-summary-total">

                            <span>
                                Total
                            </span>

                            <strong>
                                {formatCurrency(
                                    order.totalAmount
                                )}
                            </strong>

                        </div>

                    </section>

                </div>

            </div>

        </AppShell>
    );
}