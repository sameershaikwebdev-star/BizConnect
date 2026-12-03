import { useEffect, useMemo, useState } from "react";

import {
    ArrowLeft,
    ArrowRight,
    Minus,
    Package,
    Plus,
    ShoppingCart,
    Trash2,
    AlertCircle,
    CheckCircle2,
    Loader2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import AppShell from "../components/AppShell";
import api from "../services/api";

import {
    getCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
} from "../utils/cart";


export default function Cart() {

    const navigate = useNavigate();


    // =========================================================
    // STATE
    // =========================================================

    const [cart, setCart] = useState(
        getCart()
    );

    const [placingOrder, setPlacingOrder] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState(false);


    // =========================================================
    // USER
    // =========================================================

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


    // =========================================================
    // CART SYNC
    // =========================================================

    useEffect(() => {

        const syncCart = () => {

            setCart(
                getCart()
            );
        };


        window.addEventListener(
            "bizconnect-cart-updated",
            syncCart
        );


        return () => {

            window.removeEventListener(
                "bizconnect-cart-updated",
                syncCart
            );
        };

    }, []);


    // =========================================================
    // TOTAL ITEMS
    // =========================================================

    const totalItems = useMemo(() => {

        return cart.reduce(
            (total, item) =>
                total +
                Number(
                    item.quantity || 0
                ),
            0
        );

    }, [cart]);


    // =========================================================
    // SUBTOTAL
    // =========================================================

    const subtotal = useMemo(() => {

        return cart.reduce(
            (total, item) =>
                total +
                Number(
                    item.price || 0
                ) *
                Number(
                    item.quantity || 0
                ),
            0
        );

    }, [cart]);


    // =========================================================
    // INVALID STOCK ITEMS
    // =========================================================

    const invalidItems = useMemo(() => {

        return cart.filter((item) => {

            const quantity =
                Number(
                    item.quantity || 0
                );

            const available =
                Number(
                    item.availableQuantity || 0
                );

            return (
                available <= 0 ||
                quantity > available
            );
        });

    }, [cart]);


    // =========================================================
    // CHANGE QUANTITY
    // =========================================================

    const changeQuantity = (
        productId,
        nextQuantity
    ) => {

        const item =
            cart.find(
                (cartItem) =>
                    Number(
                        cartItem.productId
                    ) ===
                    Number(productId)
            );


        if (!item) {
            return;
        }


        const maxQuantity =
            Number(
                item.availableQuantity || 0
            );


        if (nextQuantity < 1) {
            return;
        }


        if (
            maxQuantity > 0 &&
            nextQuantity > maxQuantity
        ) {

            setError(
                `${item.name} has only ${maxQuantity} units available.`
            );

            return;
        }


        setError("");


        const updated =
            updateCartQuantity(
                productId,
                nextQuantity
            );


        setCart(updated);
    };


    // =========================================================
    // REMOVE ITEM
    // =========================================================

    const removeItem = (
        productId
    ) => {

        const updated =
            removeFromCart(
                productId
            );

        setCart(updated);
    };


    // =========================================================
    // CLEAR CART
    // =========================================================

    const handleClearCart = () => {

        clearCart();

        setCart([]);

        setError("");
    };


    // =========================================================
    // PLACE ORDERS
    // =========================================================

    const placeOrders = async () => {

        setError("");
        setSuccess(false);


        if (!user?.id) {

            navigate("/login");

            return;
        }


        if (cart.length === 0) {
            return;
        }


        if (invalidItems.length > 0) {

            setError(
                "Please fix the quantity or stock issues before checkout."
            );

            return;
        }


        setPlacingOrder(true);


        try {

            /*
             * Current backend accepts one product
             * per POST /orders request.
             *
             * Therefore each cart item becomes
             * one order.
             */

            for (const item of cart) {

                await api.post(
                    "/orders",
                    {
                        retailerId:
                        user.id,

                        productId:
                        item.productId,

                        quantity:
                            Number(
                                item.quantity
                            ),
                    }
                );
            }


            // Backend successfully created
            // all orders.

            clearCart();

            setCart([]);

            setSuccess(true);

        } catch (err) {

            console.error(
                "Checkout failed:",
                err
            );


            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to place the order. Please try again."
            );

        } finally {

            setPlacingOrder(false);
        }
    };


    // =========================================================
    // EMPTY CART
    // =========================================================

    if (
        cart.length === 0 &&
        !success
    ) {

        return (

            <AppShell
                title="Shopping Cart"
                subtitle="Review your wholesale items before placing an order."
            >

                <div className="cart-empty">

                    <div className="cart-empty-icon">
                        <ShoppingCart
                            size={30}
                        />
                    </div>


                    <h2>
                        Your cart is empty
                    </h2>


                    <p>
                        Add products from the
                        marketplace to start
                        a wholesale order.
                    </p>


                    <button
                        className="btn btn-primary"
                        onClick={() =>
                            navigate(
                                "/products"
                            )
                        }
                    >
                        Browse products

                        <ArrowRight
                            size={16}
                        />

                    </button>

                </div>

            </AppShell>
        );
    }


    // =========================================================
    // SUCCESS
    // =========================================================

    if (success) {

        return (

            <AppShell
                title="Order placed"
                subtitle="Your wholesale order has been submitted successfully."
            >

                <div className="checkout-success">

                    <div className="checkout-success-icon">
                        <CheckCircle2
                            size={34}
                        />
                    </div>


                    <h2>
                        Order placed successfully
                    </h2>


                    <p>
                        Your orders have been
                        sent to the suppliers
                        for processing.
                    </p>


                    <div className="checkout-success-actions">

                        <button
                            className="btn btn-primary"
                            onClick={() =>
                                navigate(
                                    "/orders"
                                )
                            }
                        >
                            View my orders

                            <ArrowRight
                                size={16}
                            />

                        </button>


                        <button
                            className="btn btn-secondary"
                            onClick={() =>
                                navigate(
                                    "/products"
                                )
                            }
                        >
                            Continue shopping
                        </button>

                    </div>

                </div>

            </AppShell>
        );
    }


    // =========================================================
    // MAIN CART
    // =========================================================

    return (

        <AppShell
            title="Shopping Cart"
            subtitle={`${totalItems} ${
                totalItems === 1
                    ? "item"
                    : "items"
            } ready for checkout`}
        >

            <div className="cart-page">

                {/* -------------------------------------------------
                    PAGE HEADER
                -------------------------------------------------- */}

                <div className="cart-page-header">

                    <div>

                        <button
                            className="cart-back-button"
                            onClick={() =>
                                navigate(
                                    "/products"
                                )
                            }
                        >
                            <ArrowLeft
                                size={16}
                            />

                            Continue shopping
                        </button>


                        <div className="cart-title-row">

                            <div className="cart-title-icon">
                                <ShoppingCart
                                    size={27}
                                />
                            </div>


                            <div>

                                <div className="eyebrow">
                                    RETAILER CART
                                </div>

                                <h1>
                                    Shopping Cart
                                </h1>

                                <p>
                                    {totalItems}{" "}
                                    {totalItems ===
                                    1
                                        ? "item"
                                        : "items"}{" "}
                                    ready for checkout
                                </p>

                            </div>

                        </div>

                    </div>


                    {cart.length > 0 && (

                        <button
                            className="cart-clear-button"
                            onClick={
                                handleClearCart
                            }
                        >
                            <Trash2
                                size={15}
                            />

                            Clear cart
                        </button>

                    )}

                </div>


                {/* -------------------------------------------------
                    ERROR
                -------------------------------------------------- */}

                {error && (

                    <div className="cart-error">

                        <AlertCircle
                            size={17}
                        />

                        <span>
                            {error}
                        </span>

                    </div>

                )}


                {/* -------------------------------------------------
                    CART LAYOUT
                -------------------------------------------------- */}

                <div className="cart-layout">

                    {/* =================================================
                        CART ITEMS
                    ================================================== */}

                    <section className="cart-items-card">

                        <div className="cart-card-header">

                            <div>

                                <strong>
                                    Cart items
                                </strong>

                                <span>
                                    {cart.length}{" "}
                                    {cart.length ===
                                    1
                                        ? "product"
                                        : "products"}
                                </span>

                            </div>

                        </div>


                        <div className="cart-items">

                            {cart.map(
                                (item) => {

                                    const quantity =
                                        Number(
                                            item.quantity ||
                                            0
                                        );

                                    const available =
                                        Number(
                                            item.availableQuantity ||
                                            0
                                        );

                                    const itemTotal =
                                        Number(
                                            item.price ||
                                            0
                                        ) *
                                        quantity;

                                    const invalid =
                                        available <=
                                        0 ||
                                        quantity >
                                        available;


                                    return (

                                        <article
                                            className="cart-item"
                                            key={
                                                item.productId
                                            }
                                        >

                                            {/* Product icon */}

                                            <div className="cart-item-image">

                                                <Package
                                                    size={
                                                        27
                                                    }
                                                />

                                            </div>


                                            {/* Main */}

                                            <div className="cart-item-main">

                                                <div className="cart-item-heading">

                                                    <div>

                                                        <span className="cart-item-category">

                                                            {item.category ||
                                                                "General"}

                                                        </span>


                                                        <h3>
                                                            {
                                                                item.name
                                                            }
                                                        </h3>


                                                        <p>
                                                            Supplier:{" "}
                                                            <strong>
                                                                {
                                                                    item.supplierName
                                                                }
                                                            </strong>
                                                        </p>

                                                    </div>


                                                    <button
                                                        className="cart-remove"
                                                        onClick={() =>
                                                            removeItem(
                                                                item.productId
                                                            )
                                                        }
                                                        aria-label={`Remove ${item.name}`}
                                                    >

                                                        <Trash2
                                                            size={
                                                                17
                                                            }
                                                        />

                                                    </button>

                                                </div>


                                                {invalid && (

                                                    <div className="cart-stock-warning">

                                                        <AlertCircle
                                                            size={
                                                                14
                                                            }
                                                        />

                                                        {available <=
                                                        0
                                                            ? "This product is currently out of stock."
                                                            : `Only ${available} units are available.`}

                                                    </div>

                                                )}


                                                <div className="cart-item-bottom">

                                                    <div className="cart-unit-price">

                                                        <strong>
                                                            ₹
                                                            {Number(
                                                                item.price ||
                                                                0
                                                            ).toLocaleString(
                                                                "en-IN"
                                                            )}
                                                        </strong>

                                                        <span>
                                                            / unit
                                                        </span>

                                                    </div>


                                                    <div className="cart-quantity">

                                                        <button
                                                            disabled={
                                                                quantity <=
                                                                1
                                                            }
                                                            onClick={() =>
                                                                changeQuantity(
                                                                    item.productId,
                                                                    quantity -
                                                                    1
                                                                )
                                                            }
                                                        >
                                                            <Minus
                                                                size={
                                                                    14
                                                                }
                                                            />
                                                        </button>


                                                        <span>
                                                            {
                                                                quantity
                                                            }
                                                        </span>


                                                        <button
                                                            disabled={
                                                                available >
                                                                0 &&
                                                                quantity >=
                                                                available
                                                            }
                                                            onClick={() =>
                                                                changeQuantity(
                                                                    item.productId,
                                                                    quantity +
                                                                    1
                                                                )
                                                            }
                                                        >
                                                            <Plus
                                                                size={
                                                                    14
                                                                }
                                                            />
                                                        </button>

                                                    </div>


                                                    <strong className="cart-item-total">

                                                        ₹
                                                        {itemTotal.toLocaleString(
                                                            "en-IN"
                                                        )}

                                                    </strong>

                                                </div>

                                            </div>

                                        </article>

                                    );
                                }
                            )}

                        </div>

                    </section>


                    {/* =================================================
                        SUMMARY
                    ================================================== */}

                    <aside className="cart-summary-card">

                        <div className="cart-summary-header">
                            Order Summary
                        </div>


                        <div className="cart-summary-body">

                            <div className="summary-row">

                                <span>
                                    Products
                                </span>

                                <strong>
                                    {cart.length}
                                </strong>

                            </div>


                            <div className="summary-row">

                                <span>
                                    Total units
                                </span>

                                <strong>
                                    {totalItems}
                                </strong>

                            </div>


                            <div className="summary-row">

                                <span>
                                    Subtotal
                                </span>

                                <strong>
                                    ₹
                                    {subtotal.toLocaleString(
                                        "en-IN"
                                    )}
                                </strong>

                            </div>


                            <div className="summary-divider" />


                            <div className="summary-total">

                                <span>
                                    Estimated total
                                </span>

                                <strong>
                                    ₹
                                    {subtotal.toLocaleString(
                                        "en-IN"
                                    )}
                                </strong>

                            </div>


                            <p className="summary-note">

                                Each cart item will be
                                submitted as a separate
                                order because the current
                                backend order API accepts
                                one product per request.

                            </p>


                            <button
                                className="btn btn-primary checkout-button"
                                disabled={
                                    placingOrder ||
                                    invalidItems.length >
                                    0
                                }
                                onClick={
                                    placeOrders
                                }
                            >

                                {placingOrder ? (

                                    <>
                                        <Loader2
                                            size={
                                                16
                                            }
                                            className="spin"
                                        />

                                        Placing orders...
                                    </>

                                ) : (

                                    <>
                                        Place Orders

                                        <ArrowRight
                                            size={
                                                16
                                            }
                                        />
                                    </>

                                )}

                            </button>


                            <button
                                className="continue-shopping"
                                onClick={() =>
                                    navigate(
                                        "/products"
                                    )
                                }
                            >
                                Continue Shopping
                            </button>

                        </div>

                    </aside>

                </div>

            </div>

        </AppShell>
    );
}