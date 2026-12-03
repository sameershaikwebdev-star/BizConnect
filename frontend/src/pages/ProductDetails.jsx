// import { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import api from "../services/api";
//
// function ProductDetails() {
//
//     const { id } = useParams();
//     const navigate = useNavigate();
//
//     const user = JSON.parse(
//         localStorage.getItem("bizconnectUser")
//     );
//
//     const [product, setProduct] = useState(null);
//     const [quantity, setQuantity] = useState(1);
//     const [loading, setLoading] = useState(true);
//     const [ordering, setOrdering] = useState(false);
//     const [message, setMessage] = useState("");
//     const [error, setError] = useState("");
//
//     useEffect(() => {
//         fetchProduct();
//     }, [id]);
//
//     const fetchProduct = async () => {
//
//         try {
//
//             const response = await api.get(
//                 `/products/${id}`
//             );
//
//             setProduct(response.data);
//
//         } catch (err) {
//
//             setError("Product not found");
//
//         } finally {
//
//             setLoading(false);
//
//         }
//     };
//
//     const placeOrder = async () => {
//
//         setMessage("");
//         setError("");
//
//         if (!user) {
//             navigate("/login");
//             return;
//         }
//
//         if (quantity <= 0) {
//             setError("Quantity must be greater than 0");
//             return;
//         }
//
//         if (quantity > product.quantity) {
//             setError(
//                 `Only ${product.quantity} units available`
//             );
//             return;
//         }
//
//         try {
//
//             setOrdering(true);
//
//             await api.post("/orders", {
//                 retailerId: user.id,
//                 productId: product.id,
//                 quantity: Number(quantity)
//             });
//
//             setMessage(
//                 "Order placed successfully! 🎉"
//             );
//
//         } catch (err) {
//
//             setError(
//                 err.response?.data?.message ||
//                 "Failed to place order"
//             );
//
//         } finally {
//
//             setOrdering(false);
//
//         }
//     };
//
//     if (loading) {
//         return <div className="center-message">
//             Loading product...
//         </div>;
//     }
//
//     if (!product) {
//         return <div className="center-message">
//             {error}
//         </div>;
//     }
//
//     return (
//         <div className="dashboard">
//
//             <nav className="navbar">
//
//                 <div
//                     className="logo"
//                     onClick={() => navigate("/dashboard")}
//                 >
//                     BizConnect
//                 </div>
//
//                 <div className="nav-right">
//
//                     <button
//                         onClick={() => navigate("/products")}
//                     >
//                         Products
//                     </button>
//
//                     <button
//                         onClick={() => navigate("/orders")}
//                     >
//                         My Orders
//                     </button>
//
//                 </div>
//
//             </nav>
//
//             <main className="product-details">
//
//                 <button
//                     className="back-button"
//                     onClick={() => navigate("/products")}
//                 >
//                     ← Back to Products
//                 </button>
//
//                 <div className="details-card">
//
//                     <div className="details-image">
//                         📦
//                     </div>
//
//                     <div className="details-info">
//
//                         <p className="category">
//                             {product.category ||
//                                 "General"}
//                         </p>
//
//                         <h1>
//                             {product.name}
//                         </h1>
//
//                         <p className="details-description">
//                             {product.description}
//                         </p>
//
//                         <h2>
//                             ₹{product.price}
//                         </h2>
//
//                         <p>
//                             Available stock:
//                             <strong>
//                                 {" "}{product.quantity}
//                             </strong>
//                         </p>
//
//                         <p>
//                             Supplier:
//                             <strong>
//                                 {" "}
//                                 {product.businessName ||
//                                     product.supplierName}
//                             </strong>
//                         </p>
//
//                         <p>
//                             Location:
//                             <strong>
//                                 {" "}
//                                 {product.location ||
//                                     "Not specified"}
//                             </strong>
//                         </p>
//
//                         <div className="quantity-section">
//
//                             <label>
//                                 Quantity
//                             </label>
//
//                             <input
//                                 type="number"
//                                 min="1"
//                                 max={product.quantity}
//                                 value={quantity}
//                                 onChange={(e) =>
//                                     setQuantity(
//                                         e.target.value
//                                     )
//                                 }
//                             />
//
//                         </div>
//
//                         <div className="order-total">
//
//                             Total:
//
//                             <strong>
//                                 ₹
//                                 {(
//                                     product.price *
//                                     Number(quantity || 0)
//                                 ).toFixed(2)}
//                             </strong>
//
//                         </div>
//
//                         {message && (
//                             <p className="success">
//                                 {message}
//                             </p>
//                         )}
//
//                         {error && (
//                             <p className="error">
//                                 {error}
//                             </p>
//                         )}
//
//                         <button
//                             className="place-order-button"
//                             onClick={placeOrder}
//                             disabled={ordering}
//                         >
//                             {ordering
//                                 ? "Placing Order..."
//                                 : "Place Order"}
//                         </button>
//
//                     </div>
//
//                 </div>
//
//             </main>
//
//         </div>
//     );
// }
//
// export default ProductDetails;

import { useEffect, useState } from "react";
import {
    ArrowLeft,
    CheckCircle2,
    Minus,
    Package,
    Plus,
    ShoppingCart,
    Store,
    MapPin,
    AlertCircle,
} from "lucide-react";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import AppShell from "../components/AppShell";
import api from "../services/api";

import { addToCart } from "../utils/cart";


export default function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();


    const [product, setProduct] =
        useState(null);

    const [quantity, setQuantity] =
        useState(1);

    const [loading, setLoading] =
        useState(true);

    const [addingToCart, setAddingToCart] =
        useState(false);

    const [error, setError] =
        useState("");

    const [cartMessage, setCartMessage] =
        useState("");


    useEffect(() => {
        loadProduct();
    }, [id]);


    const loadProduct = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await api.get(
                    `/products/${id}`
                );

            setProduct(response.data);

        } catch (err) {
            console.error(
                "Failed to load product:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Unable to load this product."
            );
        } finally {
            setLoading(false);
        }
    };


    const availableQuantity =
        Number(product?.quantity || 0);


    const price =
        Number(product?.price || 0);


    const total =
        price * quantity;


    const decreaseQuantity = () => {
        setQuantity((current) =>
            Math.max(1, current - 1)
        );

        setCartMessage("");
    };


    const increaseQuantity = () => {
        setQuantity((current) =>
            Math.min(
                availableQuantity,
                current + 1
            )
        );

        setCartMessage("");
    };


    const handleQuantityChange = (
        event
    ) => {
        const value =
            Number(event.target.value);


        if (!Number.isFinite(value)) {
            return;
        }


        if (value < 1) {
            setQuantity(1);
            return;
        }


        if (
            availableQuantity > 0 &&
            value > availableQuantity
        ) {
            setQuantity(
                availableQuantity
            );

            return;
        }


        setQuantity(value);

        setCartMessage("");
    };


    const handleAddToCart = () => {
        setError("");
        setCartMessage("");


        if (!product) {
            return;
        }


        if (availableQuantity <= 0) {
            setError(
                "This product is currently out of stock."
            );

            return;
        }


        if (
            quantity <= 0 ||
            quantity > availableQuantity
        ) {
            setError(
                `Please choose a quantity between 1 and ${availableQuantity}.`
            );

            return;
        }


        setAddingToCart(true);


        try {
            addToCart(
                product,
                quantity
            );

            setCartMessage(
                `${quantity} ${
                    quantity === 1
                        ? "unit"
                        : "units"
                } added to your cart.`
            );

        } catch (err) {
            console.error(
                "Unable to add to cart:",
                err
            );

            setError(
                "Unable to add this product to cart."
            );
        } finally {
            setAddingToCart(false);
        }
    };


    if (loading) {
        return (
            <AppShell
                title="Product"
            >
                <div className="details-loading">
                    Loading product...
                </div>
            </AppShell>
        );
    }


    if (error && !product) {
        return (
            <AppShell
                title="Product"
            >
                <div className="market-error">
                    <AlertCircle size={18} />

                    <span>
            {error}
          </span>

                    <button
                        className="btn btn-secondary"
                        onClick={() =>
                            navigate("/products")
                        }
                    >
                        Back to products
                    </button>
                </div>
            </AppShell>
        );
    }


    if (!product) {
        return null;
    }


    const supplier =
        product.businessName ||
        product.supplierName ||
        "Verified supplier";


    return (
        <AppShell>

            <div className="product-details-page">

                {/* BACK */}

                <button
                    className="details-back-button"
                    onClick={() =>
                        navigate("/products")
                    }
                >
                    <ArrowLeft size={16} />
                    Back to products
                </button>


                <div className="product-details-layout">

                    {/* =================================================
              PRODUCT INFORMATION
          ================================================== */}

                    <section className="product-details-main">

                        <div className="product-details-image">
                            <Package size={64} />
                        </div>


                        <div className="product-details-content">

              <span className="product-details-category">
                {product.category ||
                    "General"}
              </span>


                            <h1>
                                {product.name}
                            </h1>


                            <p className="product-details-description">
                                {product.description ||
                                    "Wholesale product available through BizConnect."}
                            </p>


                            <div className="details-divider" />


                            {/* SUPPLIER */}

                            <div className="supplier-info">

                                <div className="supplier-icon">
                                    <Store size={19} />
                                </div>

                                <div>
                  <span>
                    Supplier
                  </span>

                                    <strong>
                                        {supplier}
                                    </strong>
                                </div>

                            </div>


                            {/* LOCATION */}

                            {product.location && (
                                <div className="supplier-info">

                                    <div className="supplier-icon">
                                        <MapPin size={19} />
                                    </div>

                                    <div>
                    <span>
                      Location
                    </span>

                                        <strong>
                                            {product.location}
                                        </strong>
                                    </div>

                                </div>
                            )}


                            {/* STOCK */}

                            <div className="product-stock-info">

                <span>
                  Availability
                </span>

                                {availableQuantity > 0 ? (
                                    <strong className="stock-positive">
                                        {availableQuantity} units available
                                    </strong>
                                ) : (
                                    <strong className="stock-negative">
                                        Out of stock
                                    </strong>
                                )}

                            </div>

                        </div>

                    </section>


                    {/* =================================================
              BUY BOX
          ================================================== */}

                    <aside className="product-buy-box">

                        <div className="buy-box-price">

              <span>
                Wholesale price
              </span>

                            <strong>
                                ₹
                                {price.toLocaleString(
                                    "en-IN"
                                )}
                            </strong>

                            <small>
                                per unit
                            </small>

                        </div>


                        <div className="buy-box-divider" />


                        <label className="quantity-label">
                            Quantity
                        </label>


                        <div className="quantity-control">

                            <button
                                onClick={
                                    decreaseQuantity
                                }
                                disabled={
                                    quantity <= 1
                                }
                            >
                                <Minus size={16} />
                            </button>


                            <input
                                type="number"
                                min="1"
                                max={
                                    availableQuantity
                                }
                                value={quantity}
                                onChange={
                                    handleQuantityChange
                                }
                            />


                            <button
                                onClick={
                                    increaseQuantity
                                }
                                disabled={
                                    quantity >=
                                    availableQuantity
                                }
                            >
                                <Plus size={16} />
                            </button>

                        </div>


                        <div className="buy-total">

              <span>
                Order total
              </span>

                            <strong>
                                ₹
                                {total.toLocaleString(
                                    "en-IN"
                                )}
                            </strong>

                        </div>


                        {error && (
                            <div className="form-error">
                                <AlertCircle size={15} />
                                {error}
                            </div>
                        )}


                        {cartMessage && (
                            <div className="cart-added-message">
                                <CheckCircle2 size={16} />

                                <span>
                  {cartMessage}
                </span>
                            </div>
                        )}


                        <button
                            className="btn btn-primary buy-cart-button"
                            disabled={
                                addingToCart ||
                                availableQuantity <= 0
                            }
                            onClick={
                                handleAddToCart
                            }
                        >

                            <ShoppingCart size={17} />

                            {addingToCart
                                ? "Adding..."
                                : "Add to cart"}

                        </button>


                        <button
                            className="buy-view-cart"
                            onClick={() =>
                                navigate("/cart")
                            }
                        >
                            View cart
                        </button>


                        <p className="buy-box-note">
                            You can add multiple products
                            and place them together from
                            your cart.
                        </p>

                    </aside>

                </div>

            </div>

        </AppShell>
    );
}