// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../services/api";
//
// function Products() {
//
//     const navigate = useNavigate();
//
//     const [products, setProducts] = useState([]);
//     const [search, setSearch] = useState("");
//     const [loading, setLoading] = useState(true);
//
//     useEffect(() => {
//         fetchProducts();
//     }, []);
//
//     const fetchProducts = async () => {
//
//         try {
//
//             const response = await api.get("/products");
//
//             setProducts(response.data);
//
//         } catch (error) {
//
//             console.error(error);
//
//         } finally {
//
//             setLoading(false);
//
//         }
//     };
//
//     const searchProducts = async () => {
//
//         if (!search.trim()) {
//             fetchProducts();
//             return;
//         }
//
//         try {
//
//             const response = await api.get(
//                 `/products/search?name=${encodeURIComponent(search)}`
//             );
//
//             setProducts(response.data);
//
//         } catch (error) {
//
//             console.error(error);
//
//         }
//     };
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
//                         onClick={() => navigate("/orders")}
//                     >
//                         My Orders
//                     </button>
//
//                     <button
//                         onClick={() => navigate("/dashboard")}
//                     >
//                         Dashboard
//                     </button>
//
//                 </div>
//
//             </nav>
//
//             <main className="dashboard-content">
//
//                 <div className="page-heading">
//
//                     <h1>Products</h1>
//
//                     <p>
//                         Browse products from wholesale suppliers.
//                     </p>
//
//                 </div>
//
//                 <div className="search-box">
//
//                     <input
//                         type="text"
//                         placeholder="Search products..."
//                         value={search}
//                         onChange={(e) =>
//                             setSearch(e.target.value)
//                         }
//                         onKeyDown={(e) => {
//                             if (e.key === "Enter") {
//                                 searchProducts();
//                             }
//                         }}
//                     />
//
//                     <button onClick={searchProducts}>
//                         Search
//                     </button>
//
//                 </div>
//
//                 {loading ? (
//
//                     <p>Loading products...</p>
//
//                 ) : (
//
//                     <div className="product-grid">
//
//                         {products.map(product => (
//
//                             <div
//                                 className="product-card"
//                                 key={product.id}
//                             >
//
//                                 <div className="product-image">
//                                     📦
//                                 </div>
//
//                                 <div className="product-info">
//
//                                     <h3>
//                                         {product.name}
//                                     </h3>
//
//                                     <p className="category">
//                                         {product.category ||
//                                             "General"}
//                                     </p>
//
//                                     <p className="description">
//                                         {product.description}
//                                     </p>
//
//                                     <div className="product-bottom">
//
//                                         <strong>
//                                             ₹{product.price}
//                                         </strong>
//
//                                         <button
//                                             onClick={() =>
//                                                 navigate(
//                                                     `/products/${product.id}`
//                                                 )
//                                             }
//                                         >
//                                             View
//                                         </button>
//
//                                     </div>
//
//                                     <small>
//                                         {product.businessName ||
//                                             product.supplierName}
//                                     </small>
//
//                                 </div>
//
//                             </div>
//
//                         ))}
//
//                     </div>
//
//                 )}
//
//             </main>
//
//         </div>
//     );
// }
//
// export default Products;

import { useEffect, useMemo, useState } from "react";
import {
    ChevronDown,
    Filter,
    Package,
    RotateCcw,
    Search,
    SlidersHorizontal,
    X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import AppShell from "../components/AppShell";
import api from "../services/api";

export default function Products() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Search
    const [search, setSearch] = useState("");

    // Filters
    const [category, setCategory] = useState("ALL");
    const [stockFilter, setStockFilter] = useState("ALL");

    // Price
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    // Sorting
    const [sort, setSort] = useState("DEFAULT");

    // Mobile filter drawer
    const [showFilters, setShowFilters] = useState(false);


    // =========================================================
    // LOAD PRODUCTS
    // =========================================================

    useEffect(() => {
        loadProducts();
    }, []);


    const loadProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/products");

            const data = Array.isArray(response.data)
                ? response.data
                : response.data?.content || [];

            setProducts(data);
        } catch (err) {
            console.error("Failed to load products:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load products. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };


    // =========================================================
    // SEARCH
    // =========================================================

    const normalizedSearch = search
        .trim()
        .toLowerCase();


    // =========================================================
    // CATEGORIES
    // =========================================================

    const categories = useMemo(() => {
        const values = products
            .map((product) => product.category)
            .filter(Boolean);

        return ["ALL", ...new Set(values)];
    }, [products]);


    // =========================================================
    // FILTER + SORT
    // =========================================================

    const filteredProducts = useMemo(() => {
        let result = [...products];


        // SEARCH
        if (normalizedSearch) {
            result = result.filter((product) => {
                const searchableText = [
                    product.name,
                    product.category,
                    product.description,
                    product.businessName,
                    product.supplierName,
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                return searchableText.includes(normalizedSearch);
            });
        }


        // CATEGORY
        if (category !== "ALL") {
            result = result.filter(
                (product) =>
                    String(product.category || "").toLowerCase() ===
                    String(category).toLowerCase()
            );
        }


        // STOCK
        if (stockFilter === "IN_STOCK") {
            result = result.filter(
                (product) => Number(product.quantity || 0) > 0
            );
        }

        if (stockFilter === "OUT_OF_STOCK") {
            result = result.filter(
                (product) => Number(product.quantity || 0) <= 0
            );
        }


        // MIN PRICE
        if (minPrice !== "") {
            result = result.filter(
                (product) =>
                    Number(product.price || 0) >= Number(minPrice)
            );
        }


        // MAX PRICE
        if (maxPrice !== "") {
            result = result.filter(
                (product) =>
                    Number(product.price || 0) <= Number(maxPrice)
            );
        }


        // SORT
        switch (sort) {
            case "PRICE_LOW":
                result.sort(
                    (a, b) =>
                        Number(a.price || 0) -
                        Number(b.price || 0)
                );
                break;

            case "PRICE_HIGH":
                result.sort(
                    (a, b) =>
                        Number(b.price || 0) -
                        Number(a.price || 0)
                );
                break;

            case "STOCK_HIGH":
                result.sort(
                    (a, b) =>
                        Number(b.quantity || 0) -
                        Number(a.quantity || 0)
                );
                break;

            case "NAME":
                result.sort((a, b) =>
                    String(a.name || "").localeCompare(
                        String(b.name || "")
                    )
                );
                break;

            default:
                break;
        }

        return result;
    }, [
        products,
        normalizedSearch,
        category,
        stockFilter,
        minPrice,
        maxPrice,
        sort,
    ]);


    // =========================================================
    // RESET FILTERS
    // =========================================================

    const resetFilters = () => {
        setSearch("");
        setCategory("ALL");
        setStockFilter("ALL");
        setMinPrice("");
        setMaxPrice("");
        setSort("DEFAULT");
    };


    const hasFilters =
        search ||
        category !== "ALL" ||
        stockFilter !== "ALL" ||
        minPrice !== "" ||
        maxPrice !== "" ||
        sort !== "DEFAULT";


    // =========================================================
    // PRODUCT CARD
    // =========================================================

    const ProductCard = ({ product }) => {
        const quantity = Number(product.quantity || 0);

        const supplier =
            product.businessName ||
            product.supplierName ||
            "Verified supplier";

        return (
            <article
                className="market-product-card"
                onClick={() =>
                    navigate(`/products/${product.id}`)
                }
            >

                <div className="market-product-image">
                    <Package size={30} />
                </div>


                <div className="market-product-body">

                    <div className="market-product-category">
                        {product.category || "General"}
                    </div>


                    <h3>
                        {product.name}
                    </h3>


                    <p className="market-product-description">
                        {product.description ||
                            "Wholesale product available on BizConnect."}
                    </p>


                    <div className="market-product-supplier">
                        <span className="supplier-dot" />

                        <span>
              {supplier}
            </span>
                    </div>


                    <div className="market-product-footer">

                        <div>
                            <strong className="market-product-price">
                                ₹{Number(product.price || 0).toLocaleString("en-IN")}
                            </strong>

                            <span className="price-unit">
                / unit
              </span>
                        </div>


                        <span
                            className={
                                quantity > 0
                                    ? "stock-badge in-stock"
                                    : "stock-badge out-stock"
                            }
                        >
              {quantity > 0
                  ? `${quantity} in stock`
                  : "Out of stock"}
            </span>

                    </div>

                </div>

            </article>
        );
    };


    // =========================================================
    // LOADING CARD
    // =========================================================

    const LoadingCard = () => (
        <div className="market-product-card skeleton-card">

            <div className="skeleton skeleton-image" />

            <div className="skeleton-content">

                <div className="skeleton skeleton-small" />

                <div className="skeleton skeleton-title" />

                <div className="skeleton skeleton-line" />

                <div className="skeleton skeleton-line short" />

                <div className="skeleton skeleton-price" />

            </div>

        </div>
    );


    return (
        <AppShell
            title="Products"
            subtitle="Discover products from trusted wholesale suppliers."
        >

            {/* =====================================================
          MARKETPLACE HEADER
      ====================================================== */}

            <section className="marketplace-toolbar">

                <div className="marketplace-search">

                    <Search size={18} />

                    <input
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        placeholder="Search products, categories, suppliers..."
                    />

                    {search && (
                        <button
                            className="search-clear"
                            onClick={() => setSearch("")}
                            type="button"
                        >
                            <X size={16} />
                        </button>
                    )}

                </div>


                <div className="marketplace-toolbar-right">

          <span className="result-count">
            {filteredProducts.length} products
          </span>


                    <div className="sort-control">

            <span>
              Sort by
            </span>

                        <select
                            value={sort}
                            onChange={(event) =>
                                setSort(event.target.value)
                            }
                        >
                            <option value="DEFAULT">
                                Recommended
                            </option>

                            <option value="PRICE_LOW">
                                Price: Low to High
                            </option>

                            <option value="PRICE_HIGH">
                                Price: High to Low
                            </option>

                            <option value="STOCK_HIGH">
                                Stock Available
                            </option>

                            <option value="NAME">
                                Name: A-Z
                            </option>
                        </select>

                        <ChevronDown size={15} />

                    </div>


                    <button
                        className="mobile-filter-button"
                        onClick={() =>
                            setShowFilters(true)
                        }
                    >
                        <SlidersHorizontal size={17} />
                        Filters
                    </button>

                </div>

            </section>


            {/* =====================================================
          MARKETPLACE BODY
      ====================================================== */}

            <section className="marketplace-layout">


                {/* ===================================================
            DESKTOP FILTER SIDEBAR
        ==================================================== */}

                <aside className="market-filter-sidebar">

                    <div className="filter-header">

                        <div>
                            <Filter size={17} />

                            <strong>
                                Filters
                            </strong>
                        </div>


                        {hasFilters && (
                            <button
                                onClick={resetFilters}
                                className="clear-filter-button"
                            >
                                <RotateCcw size={13} />
                                Clear
                            </button>
                        )}

                    </div>


                    {/* CATEGORY */}

                    <div className="filter-group">

                        <h4>
                            Category
                        </h4>

                        <div className="filter-options">

                            {categories.map((item) => (

                                <button
                                    key={item}
                                    className={
                                        category === item
                                            ? "filter-option active"
                                            : "filter-option"
                                    }
                                    onClick={() =>
                                        setCategory(item)
                                    }
                                >

                  <span className="filter-radio">
                    {category === item && (
                        <span />
                    )}
                  </span>

                                    <span>
                    {item === "ALL"
                        ? "All categories"
                        : item}
                  </span>

                                </button>

                            ))}

                        </div>

                    </div>


                    {/* PRICE */}

                    <div className="filter-group">

                        <h4>
                            Price range
                        </h4>

                        <div className="price-inputs">

                            <div>
                                <span>₹</span>

                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Min"
                                    value={minPrice}
                                    onChange={(event) =>
                                        setMinPrice(event.target.value)
                                    }
                                />
                            </div>


                            <span className="price-dash">
                —
              </span>


                            <div>
                                <span>₹</span>

                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Max"
                                    value={maxPrice}
                                    onChange={(event) =>
                                        setMaxPrice(event.target.value)
                                    }
                                />
                            </div>

                        </div>

                    </div>


                    {/* STOCK */}

                    <div className="filter-group">

                        <h4>
                            Availability
                        </h4>

                        <div className="filter-options">

                            <button
                                className={
                                    stockFilter === "ALL"
                                        ? "filter-option active"
                                        : "filter-option"
                                }
                                onClick={() =>
                                    setStockFilter("ALL")
                                }
                            >

                <span className="filter-radio">
                  {stockFilter === "ALL" && (
                      <span />
                  )}
                </span>

                                All products

                            </button>


                            <button
                                className={
                                    stockFilter === "IN_STOCK"
                                        ? "filter-option active"
                                        : "filter-option"
                                }
                                onClick={() =>
                                    setStockFilter("IN_STOCK")
                                }
                            >

                <span className="filter-radio">
                  {stockFilter === "IN_STOCK" && (
                      <span />
                  )}
                </span>

                                In stock

                            </button>


                            <button
                                className={
                                    stockFilter === "OUT_OF_STOCK"
                                        ? "filter-option active"
                                        : "filter-option"
                                }
                                onClick={() =>
                                    setStockFilter("OUT_OF_STOCK")
                                }
                            >

                <span className="filter-radio">
                  {stockFilter === "OUT_OF_STOCK" && (
                      <span />
                  )}
                </span>

                                Out of stock

                            </button>

                        </div>

                    </div>

                </aside>


                {/* ===================================================
            PRODUCTS
        ==================================================== */}

                <div className="market-products-area">

                    {error && (
                        <div className="market-error">

                            <div>
                                {error}
                            </div>

                            <button
                                onClick={loadProducts}
                                className="btn btn-secondary"
                            >
                                Try again
                            </button>

                        </div>
                    )}


                    {loading ? (

                        <div className="market-product-grid">

                            {Array.from({
                                length: 8,
                            }).map((_, index) => (
                                <LoadingCard
                                    key={index}
                                />
                            ))}

                        </div>

                    ) : filteredProducts.length > 0 ? (

                        <div className="market-product-grid">

                            {filteredProducts.map(
                                (product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                )
                            )}

                        </div>

                    ) : (

                        <div className="market-empty">

                            <div className="market-empty-icon">
                                <Package size={27} />
                            </div>

                            <h3>
                                No products found
                            </h3>

                            <p>
                                Try changing your search or
                                filter criteria.
                            </p>

                            {hasFilters && (
                                <button
                                    className="btn btn-secondary"
                                    onClick={resetFilters}
                                >
                                    <RotateCcw size={15} />
                                    Clear filters
                                </button>
                            )}

                        </div>

                    )}

                </div>

            </section>


            {/* =====================================================
          MOBILE FILTER DRAWER
      ====================================================== */}

            {showFilters && (
                <div
                    className="filter-drawer-overlay"
                    onClick={() =>
                        setShowFilters(false)
                    }
                >

                    <aside
                        className="filter-drawer"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div className="filter-drawer-header">

                            <div>
                                <SlidersHorizontal size={18} />

                                <strong>
                                    Filters
                                </strong>
                            </div>

                            <button
                                onClick={() =>
                                    setShowFilters(false)
                                }
                            >
                                <X size={19} />
                            </button>

                        </div>


                        <div className="filter-drawer-body">

                            {/* CATEGORY */}

                            <div className="filter-group">

                                <h4>
                                    Category
                                </h4>

                                <div className="filter-options">

                                    {categories.map((item) => (

                                        <button
                                            key={item}
                                            className={
                                                category === item
                                                    ? "filter-option active"
                                                    : "filter-option"
                                            }
                                            onClick={() =>
                                                setCategory(item)
                                            }
                                        >

                      <span className="filter-radio">
                        {category === item && (
                            <span />
                        )}
                      </span>

                                            {item === "ALL"
                                                ? "All categories"
                                                : item}

                                        </button>

                                    ))}

                                </div>

                            </div>


                            {/* PRICE */}

                            <div className="filter-group">

                                <h4>
                                    Price range
                                </h4>

                                <div className="price-inputs">

                                    <div>
                                        <span>₹</span>

                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Min"
                                            value={minPrice}
                                            onChange={(event) =>
                                                setMinPrice(
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </div>

                                    <span className="price-dash">
                    —
                  </span>

                                    <div>
                                        <span>₹</span>

                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Max"
                                            value={maxPrice}
                                            onChange={(event) =>
                                                setMaxPrice(
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </div>

                                </div>

                            </div>


                            {/* STOCK */}

                            <div className="filter-group">

                                <h4>
                                    Availability
                                </h4>

                                <div className="filter-options">

                                    {[
                                        ["ALL", "All products"],
                                        ["IN_STOCK", "In stock"],
                                        [
                                            "OUT_OF_STOCK",
                                            "Out of stock",
                                        ],
                                    ].map(
                                        ([value, label]) => (
                                            <button
                                                key={value}
                                                className={
                                                    stockFilter === value
                                                        ? "filter-option active"
                                                        : "filter-option"
                                                }
                                                onClick={() =>
                                                    setStockFilter(value)
                                                }
                                            >

                        <span className="filter-radio">
                          {stockFilter ===
                              value && (
                                  <span />
                              )}
                        </span>

                                                {label}

                                            </button>
                                        )
                                    )}

                                </div>

                            </div>

                        </div>


                        <div className="filter-drawer-footer">

                            <button
                                className="btn btn-secondary"
                                onClick={resetFilters}
                            >
                                Reset
                            </button>

                            <button
                                className="btn btn-primary"
                                onClick={() =>
                                    setShowFilters(false)
                                }
                            >
                                Show{" "}
                                {filteredProducts.length} products
                            </button>

                        </div>

                    </aside>

                </div>
            )}

        </AppShell>
    );
}