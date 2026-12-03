import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    ArrowRight,
    CheckCircle2,
    ClipboardList,
    Clock3,
    FileText,
    Package,
    Plus,
    ShoppingBag,
    Store,
    TrendingUp,
    XCircle,
} from "lucide-react";

import {
    useNavigate,
} from "react-router-dom";

import AppShell from "../components/AppShell";
import api from "../services/api";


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


function formatDate(value) {

    if (!value) {
        return "—";
    }

    const date =
        new Date(value);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return String(value);

    }

    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }
    );

}


export default function Dashboard() {

    const navigate =
        useNavigate();

    const user = useMemo(
        () => getUser(),
        []
    );


    const isWholesaler =
        user?.role === "WHOLESALER";


    const isRetailer =
        user?.role === "RETAILER";


    const [products, setProducts] =
        useState([]);

    const [orders, setOrders] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // =========================================================
    // LOAD WHOLESALER DATA
    // =========================================================

    const loadWholesalerDashboard =
        useCallback(
            async () => {

                if (!user?.id) {
                    return;
                }

                setLoading(true);
                setError("");

                try {

                    const [
                        productsResponse,
                        ordersResponse,
                    ] =
                        await Promise.all([
                            api.get(
                                "/products"
                            ),

                            api.get(
                                `/orders/incoming?supplierId=${user.id}`
                            ),
                        ]);


                    const allProducts =
                        Array.isArray(
                            productsResponse.data
                        )
                            ? productsResponse.data
                            : [];


                    const ownProducts =
                        allProducts.filter(
                            (product) =>
                                Number(
                                    product.supplierId ??
                                    product.supplier?.id
                                ) ===
                                Number(user.id)
                        );


                    const incomingOrders =
                        Array.isArray(
                            ordersResponse.data
                        )
                            ? ordersResponse.data
                            : [];


                    setProducts(
                        ownProducts
                    );

                    setOrders(
                        incomingOrders
                    );

                } catch (err) {

                    console.error(
                        "Failed to load wholesaler dashboard:",
                        err
                    );

                    setError(
                        err.response?.data?.message ||
                        err.response?.data?.error ||
                        "Unable to load dashboard data."
                    );

                } finally {

                    setLoading(false);

                }

            },
            [user?.id]
        );


    // =========================================================
    // LOAD RETAILER DATA
    // =========================================================

    const loadRetailerDashboard =
        useCallback(
            async () => {

                if (!user?.id) {
                    return;
                }

                setLoading(true);
                setError("");

                try {

                    const response =
                        await api.get(
                            `/orders/my?retailerId=${user.id}`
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
                        "Failed to load retailer dashboard:",
                        err
                    );

                    setError(
                        err.response?.data?.message ||
                        err.response?.data?.error ||
                        "Unable to load dashboard data."
                    );

                } finally {

                    setLoading(false);

                }

            },
            [user?.id]
        );


    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {

        if (isWholesaler) {

            loadWholesalerDashboard();

        } else if (isRetailer) {

            loadRetailerDashboard();

        }

    }, [
        isWholesaler,
        isRetailer,
        loadWholesalerDashboard,
        loadRetailerDashboard,
    ]);


    // =========================================================
    // WHOLESALER CALCULATIONS
    // =========================================================

    const wholesalerStats =
        useMemo(() => {

            const totalStock =
                products.reduce(
                    (total, product) =>
                        total +
                        Number(
                            product.quantity ||
                            product.stock ||
                            0
                        ),
                    0
                );


            const pendingOrders =
                orders.filter(
                    (order) =>
                        normalizeStatus(
                            order.status
                        ) === "PENDING"
                ).length;


            const acceptedOrders =
                orders.filter(
                    (order) =>
                        normalizeStatus(
                            order.status
                        ) === "ACCEPTED"
                ).length;


            const rejectedOrders =
                orders.filter(
                    (order) =>
                        normalizeStatus(
                            order.status
                        ) === "REJECTED"
                ).length;


            const orderValue =
                orders.reduce(
                    (total, order) =>
                        total +
                        Number(
                            order.totalAmount ??
                            (
                                Number(
                                    order.price || 0
                                ) *
                                Number(
                                    order.quantity || 0
                                )
                            )
                        ),
                    0
                );


            return {
                totalProducts:
                products.length,

                totalStock,

                pendingOrders,

                acceptedOrders,

                rejectedOrders,

                orderValue,
            };

        }, [
            products,
            orders,
        ]);


    // =========================================================
    // RETAILER CALCULATIONS
    // =========================================================

    const retailerStats =
        useMemo(() => {

            const pending =
                orders.filter(
                    (order) =>
                        normalizeStatus(
                            order.status
                        ) === "PENDING"
                ).length;


            const accepted =
                orders.filter(
                    (order) =>
                        normalizeStatus(
                            order.status
                        ) === "ACCEPTED"
                ).length;


            const spent =
                orders.reduce(
                    (total, order) =>
                        total +
                        Number(
                            order.totalAmount ??
                            (
                                Number(
                                    order.price || 0
                                ) *
                                Number(
                                    order.quantity || 0
                                )
                            )
                        ),
                    0
                );


            return {
                totalOrders:
                orders.length,

                pending,

                accepted,

                spent,

            };

        }, [orders]);


    // =========================================================
    // WHOLESALER DASHBOARD
    // =========================================================

    if (isWholesaler) {

        return (

            <AppShell
                title="Wholesaler Dashboard"
                subtitle="Manage your catalog and incoming orders."
            >

                {error && (

                    <div className="cart-alert cart-alert-error">
                        {error}
                    </div>

                )}


                {/* =================================================
                    STATS
                ================================================== */}

                <section className="dashboard-stats-grid">

                    <div className="dashboard-stat-card">

                        <div className="dashboard-stat-icon">
                            <Package size={20} />
                        </div>

                        <div>
                            <span>
                                Products
                            </span>

                            <strong>
                                {loading
                                    ? "—"
                                    : wholesalerStats.totalProducts}
                            </strong>
                        </div>

                    </div>


                    <div className="dashboard-stat-card">

                        <div className="dashboard-stat-icon">
                            <ShoppingBag size={20} />
                        </div>

                        <div>
                            <span>
                                Total Stock
                            </span>

                            <strong>
                                {loading
                                    ? "—"
                                    : wholesalerStats.totalStock}
                            </strong>
                        </div>

                    </div>


                    <div className="dashboard-stat-card">

                        <div className="dashboard-stat-icon">
                            <Clock3 size={20} />
                        </div>

                        <div>
                            <span>
                                Pending Orders
                            </span>

                            <strong>
                                {loading
                                    ? "—"
                                    : wholesalerStats.pendingOrders}
                            </strong>
                        </div>

                    </div>


                    <div className="dashboard-stat-card">

                        <div className="dashboard-stat-icon">
                            <TrendingUp size={20} />
                        </div>

                        <div>
                            <span>
                                Order Value
                            </span>

                            <strong>
                                {loading
                                    ? "—"
                                    : formatCurrency(
                                        wholesalerStats.orderValue
                                    )}
                            </strong>
                        </div>

                    </div>


                    <div className="dashboard-stat-card">

                        <div className="dashboard-stat-icon">
                            <CheckCircle2 size={20} />
                        </div>

                        <div>
                            <span>
                                Accepted Orders
                            </span>

                            <strong>
                                {loading
                                    ? "—"
                                    : wholesalerStats.acceptedOrders}
                            </strong>
                        </div>

                    </div>


                    <div className="dashboard-stat-card">

                        <div className="dashboard-stat-icon">
                            <XCircle size={20} />
                        </div>

                        <div>
                            <span>
                                Rejected Orders
                            </span>

                            <strong>
                                {loading
                                    ? "—"
                                    : wholesalerStats.rejectedOrders}
                            </strong>
                        </div>

                    </div>

                </section>


                {/* =================================================
                    LOWER CONTENT
                ================================================== */}

                <section className="dashboard-main-grid">

                    {/* RECENT ORDERS */}

                    <div className="dashboard-panel">

                        <div className="dashboard-panel-header">

                            <div>

                                <h2>
                                    Recent Incoming Orders
                                </h2>

                                <p>
                                    Latest orders from retailers.
                                </p>

                            </div>


                            <button
                                className="dashboard-link-button"
                                onClick={() =>
                                    navigate(
                                        "/wholesaler/orders"
                                    )
                                }
                            >
                                View all
                                <ArrowRight size={15} />
                            </button>

                        </div>


                        {orders.length === 0 ? (

                            <div className="dashboard-empty">

                                <ShoppingBag
                                    size={28}
                                />

                                <h3>
                                    No incoming orders
                                </h3>

                                <p>
                                    Orders from retailers will appear here.
                                </p>

                            </div>

                        ) : (

                            <div className="dashboard-order-list">

                                {orders
                                    .slice(0, 5)
                                    .map(
                                        (order) => (

                                            <div
                                                className="dashboard-order-row"
                                                key={
                                                    order.id ||
                                                    order.orderId
                                                }
                                            >

                                                <div>

                                                    <strong>
                                                        #
                                                        {order.id ||
                                                            order.orderId}
                                                    </strong>

                                                    <span>
                                                        {order.productName ||
                                                            "Product"}
                                                    </span>

                                                </div>


                                                <div>

                                                    <strong>
                                                        {formatCurrency(
                                                            order.totalAmount ??
                                                            (
                                                                Number(
                                                                    order.price ||
                                                                    0
                                                                ) *
                                                                Number(
                                                                    order.quantity ||
                                                                    0
                                                                )
                                                            )
                                                        )}
                                                    </strong>

                                                    <span>
                                                        {formatDate(
                                                            order.createdAt
                                                        )}
                                                    </span>

                                                </div>


                                                <span
                                                    className={`status-pill status-${normalizeStatus(
                                                        order.status
                                                    ).toLowerCase()}`}
                                                >
                                                    {normalizeStatus(
                                                        order.status
                                                    )}
                                                </span>

                                            </div>

                                        )
                                    )}

                            </div>

                        )}

                    </div>


                    {/* QUICK ACTIONS */}

                    <div className="dashboard-panel">

                        <div className="dashboard-panel-header">

                            <div>

                                <h2>
                                    Quick Actions
                                </h2>

                                <p>
                                    Manage your wholesale business.
                                </p>

                            </div>

                        </div>


                        <div className="dashboard-quick-actions">

                            {/* IMPORTANT:
                                This now goes to
                                /wholesaler/products
                            */}

                            <button
                                className="dashboard-action-card"
                                onClick={() =>
                                    navigate(
                                        "/wholesaler/products"
                                    )
                                }
                            >

                                <div className="dashboard-action-icon">
                                    <Plus size={19} />
                                </div>

                                <div>

                                    <strong>
                                        Manage Products
                                    </strong>

                                    <span>
                                        Add and manage your catalog
                                    </span>

                                </div>

                                <ArrowRight
                                    size={16}
                                />

                            </button>


                            <button
                                className="dashboard-action-card"
                                onClick={() =>
                                    navigate(
                                        "/wholesaler/orders"
                                    )
                                }
                            >

                                <div className="dashboard-action-icon">
                                    <ClipboardIcon />
                                </div>

                                <div>

                                    <strong>
                                        Incoming Orders
                                    </strong>

                                    <span>
                                        Review retailer orders
                                    </span>

                                </div>

                                <ArrowRight
                                    size={16}
                                />

                            </button>


                            <button
                                className="dashboard-action-card"
                                onClick={() =>
                                    navigate(
                                        "/wholesaler/documents"
                                    )
                                }
                            >

                                <div className="dashboard-action-icon">
                                    <FileText size={19} />
                                </div>

                                <div>

                                    <strong>
                                        Business Documents
                                    </strong>

                                    <span>
                                        Manage verification documents
                                    </span>

                                </div>

                                <ArrowRight
                                    size={16}
                                />

                            </button>

                        </div>

                    </div>

                </section>

            </AppShell>

        );

    }


    // =========================================================
    // RETAILER DASHBOARD
    // =========================================================

    return (

        <AppShell
            title="Retailer Dashboard"
            subtitle="Discover products and manage your wholesale orders."
        >

            {error && (

                <div className="cart-alert cart-alert-error">
                    {error}
                </div>

            )}


            <section className="dashboard-stats-grid">

                <div className="dashboard-stat-card">

                    <div className="dashboard-stat-icon">
                        <ShoppingBag size={20} />
                    </div>

                    <div>
                        <span>
                            Total Orders
                        </span>

                        <strong>
                            {loading
                                ? "—"
                                : retailerStats.totalOrders}
                        </strong>
                    </div>

                </div>


                <div className="dashboard-stat-card">

                    <div className="dashboard-stat-icon">
                        <Clock3 size={20} />
                    </div>

                    <div>
                        <span>
                            Pending
                        </span>

                        <strong>
                            {loading
                                ? "—"
                                : retailerStats.pending}
                        </strong>
                    </div>

                </div>


                <div className="dashboard-stat-card">

                    <div className="dashboard-stat-icon">
                        <CheckCircle2 size={20} />
                    </div>

                    <div>
                        <span>
                            Accepted
                        </span>

                        <strong>
                            {loading
                                ? "—"
                                : retailerStats.accepted}
                        </strong>
                    </div>

                </div>


                <div className="dashboard-stat-card">

                    <div className="dashboard-stat-icon">
                        <TrendingUp size={20} />
                    </div>

                    <div>
                        <span>
                            Total Spent
                        </span>

                        <strong>
                            {loading
                                ? "—"
                                : formatCurrency(
                                    retailerStats.spent
                                )}
                        </strong>
                    </div>

                </div>

            </section>


            <section className="dashboard-main-grid">

                <div className="dashboard-panel">

                    <div className="dashboard-panel-header">

                        <div>

                            <h2>
                                Recent Orders
                            </h2>

                            <p>
                                Your latest wholesale orders.
                            </p>

                        </div>


                        <button
                            className="dashboard-link-button"
                            onClick={() =>
                                navigate(
                                    "/orders"
                                )
                            }
                        >
                            View all
                            <ArrowRight size={15} />
                        </button>

                    </div>


                    {orders.length === 0 ? (

                        <div className="dashboard-empty">

                            <ShoppingBag
                                size={28}
                            />

                            <h3>
                                No orders yet
                            </h3>

                            <p>
                                Browse products and place your first order.
                            </p>

                            <button
                                className="btn btn-primary"
                                onClick={() =>
                                    navigate(
                                        "/products"
                                    )
                                }
                            >
                                Browse Products
                            </button>

                        </div>

                    ) : (

                        <div className="dashboard-order-list">

                            {orders
                                .slice(0, 5)
                                .map(
                                    (order) => (

                                        <div
                                            className="dashboard-order-row"
                                            key={
                                                order.id ||
                                                order.orderId
                                            }
                                        >

                                            <div>

                                                <strong>
                                                    #
                                                    {order.id ||
                                                        order.orderId}
                                                </strong>

                                                <span>
                                                    {order.productName ||
                                                        "Product"}
                                                </span>

                                            </div>


                                            <div>

                                                <strong>
                                                    {formatCurrency(
                                                        order.totalAmount ??
                                                        (
                                                            Number(
                                                                order.price ||
                                                                0
                                                            ) *
                                                            Number(
                                                                order.quantity ||
                                                                0
                                                            )
                                                        )
                                                    )}
                                                </strong>

                                                <span>
                                                    {formatDate(
                                                        order.createdAt
                                                    )}
                                                </span>

                                            </div>


                                            <span
                                                className={`status-pill status-${normalizeStatus(
                                                    order.status
                                                ).toLowerCase()}`}
                                            >
                                                {normalizeStatus(
                                                    order.status
                                                )}
                                            </span>

                                        </div>

                                    )
                                )}

                        </div>

                    )}

                </div>


                <div className="dashboard-panel">

                    <div className="dashboard-panel-header">

                        <div>

                            <h2>
                                Quick Actions
                            </h2>

                            <p>
                                Start managing your wholesale purchases.
                            </p>

                        </div>

                    </div>


                    <div className="dashboard-quick-actions">

                        <button
                            className="dashboard-action-card"
                            onClick={() =>
                                navigate(
                                    "/products"
                                )
                            }
                        >

                            <div className="dashboard-action-icon">
                                <Package size={19} />
                            </div>

                            <div>

                                <strong>
                                    Browse Products
                                </strong>

                                <span>
                                    Discover wholesale products
                                </span>

                            </div>

                            <ArrowRight
                                size={16}
                            />

                        </button>


                        <button
                            className="dashboard-action-card"
                            onClick={() =>
                                navigate(
                                    "/orders"
                                )
                            }
                        >

                            <div className="dashboard-action-icon">
                                <ShoppingBag size={19} />
                            </div>

                            <div>

                                <strong>
                                    My Orders
                                </strong>

                                <span>
                                    Track your orders
                                </span>

                            </div>

                            <ArrowRight
                                size={16}
                            />

                        </button>


                        <button
                            className="dashboard-action-card"
                            onClick={() =>
                                navigate(
                                    "/suppliers"
                                )
                            }
                        >

                            <div className="dashboard-action-icon">
                                <StoreIcon />
                            </div>

                            <div>

                                <strong>
                                    Find Suppliers
                                </strong>

                                <span>
                                    Discover wholesalers
                                </span>

                            </div>

                            <ArrowRight
                                size={16}
                            />

                        </button>

                    </div>

                </div>

            </section>

        </AppShell>

    );

}


// =========================================================
// SMALL ICON HELPERS
// =========================================================

function ClipboardIcon() {

    return (
        <ClipboardList
            size={19}
        />
    );

}


function StoreIcon() {

    return (
        <Store
            size={19}
        />
    );

}