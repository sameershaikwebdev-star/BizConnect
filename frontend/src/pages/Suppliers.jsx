import { useEffect, useMemo, useState } from "react";
import {
    Building2,
    MapPin,
    Package,
    Search,
    Store,
    Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import api from "../services/api";

function getSupplierName(product) {
    return (
        product?.businessName ||
        product?.supplierName ||
        "Unknown Supplier"
    );
}

function getSupplierId(product) {
    return (
        product?.supplierId ??
        product?.supplier?.id ??
        getSupplierName(product)
    );
}

function getSupplierLocation(product) {
    return (
        product?.location ||
        product?.supplierLocation ||
        "Location not available"
    );
}

export default function Suppliers() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("ALL");

    useEffect(() => {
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
                console.error("Failed to load suppliers:", err);

                setError(
                    err?.response?.data?.message ||
                    err?.response?.data?.error ||
                    "Unable to load suppliers."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProducts();
    }, []);

    const categories = useMemo(() => {
        return [
            "ALL",
            ...new Set(
                products
                    .map((product) => product.category)
                    .filter(Boolean)
            ),
        ];
    }, [products]);

    const suppliers = useMemo(() => {
        const supplierMap = new Map();

        products.forEach((product) => {
            const supplierId = getSupplierId(product);

            if (!supplierMap.has(supplierId)) {
                supplierMap.set(supplierId, {
                    id: supplierId,
                    name: getSupplierName(product),
                    location: getSupplierLocation(product),
                    products: [],
                    categories: new Set(),
                    totalStock: 0,
                });
            }

            const supplier = supplierMap.get(supplierId);

            supplier.products.push(product);

            if (product.category) {
                supplier.categories.add(product.category);
            }

            supplier.totalStock += Number(product.quantity || 0);

            if (
                supplier.location === "Location not available" &&
                product.location
            ) {
                supplier.location = product.location;
            }
        });

        return Array.from(supplierMap.values()).map((supplier) => ({
            ...supplier,
            categories: Array.from(supplier.categories),
        }));
    }, [products]);

    const filteredSuppliers = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return suppliers.filter((supplier) => {
            const matchesSearch =
                !searchValue ||
                supplier.name.toLowerCase().includes(searchValue) ||
                supplier.location.toLowerCase().includes(searchValue) ||
                supplier.categories.some((item) =>
                    item.toLowerCase().includes(searchValue)
                );

            const matchesCategory =
                category === "ALL" ||
                supplier.categories.includes(category);

            return matchesSearch && matchesCategory;
        });
    }, [suppliers, search, category]);

    const openSupplier = (supplier) => {
        navigate(
            `/suppliers/${encodeURIComponent(String(supplier.id))}`
        );
    };

    return (
        <AppShell
            title="Suppliers"
            subtitle="Discover verified wholesale suppliers and their product catalogs."
        >
            <div className="suppliers-page">

                {/* Toolbar */}
                <section className="suppliers-toolbar">

                    <div className="supplier-search">
                        <Search size={17} />

                        <input
                            type="text"
                            placeholder="Search suppliers, locations or categories..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <div className="supplier-category-filter">
                        <select
                            value={category}
                            onChange={(event) =>
                                setCategory(event.target.value)
                            }
                        >
                            {categories.map((item) => (
                                <option
                                    key={item}
                                    value={item}
                                >
                                    {item === "ALL"
                                        ? "All Categories"
                                        : item}
                                </option>
                            ))}
                        </select>
                    </div>

                </section>

                {/* Stats */}
                {!loading && !error && (
                    <section className="supplier-summary">

                        <div className="supplier-summary-card">
                            <div className="supplier-summary-icon">
                                <Building2 size={18} />
                            </div>

                            <div>
                                <span>Total Suppliers</span>
                                <strong>{suppliers.length}</strong>
                            </div>
                        </div>

                        <div className="supplier-summary-card">
                            <div className="supplier-summary-icon">
                                <Package size={18} />
                            </div>

                            <div>
                                <span>Total Products</span>
                                <strong>{products.length}</strong>
                            </div>
                        </div>

                        <div className="supplier-summary-card">
                            <div className="supplier-summary-icon">
                                <Users size={18} />
                            </div>

                            <div>
                                <span>Showing</span>
                                <strong>
                                    {filteredSuppliers.length}
                                </strong>
                            </div>
                        </div>

                    </section>
                )}

                {/* Loading */}
                {loading && (
                    <div className="supplier-grid">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div
                                className="supplier-card supplier-skeleton"
                                key={index}
                            >
                                <div className="skeleton-line skeleton-avatar" />
                                <div className="skeleton-line skeleton-title" />
                                <div className="skeleton-line skeleton-text" />
                                <div className="skeleton-line skeleton-text short" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="suppliers-state suppliers-error">
                        <Building2 size={28} />
                        <h3>Unable to load suppliers</h3>
                        <p>{error}</p>
                    </div>
                )}

                {/* Empty */}
                {!loading &&
                    !error &&
                    filteredSuppliers.length === 0 && (
                        <div className="suppliers-state">
                            <Store size={30} />
                            <h3>No suppliers found</h3>
                            <p>
                                Try changing your search or category
                                filter.
                            </p>
                        </div>
                    )}

                {/* Supplier Cards */}
                {!loading &&
                    !error &&
                    filteredSuppliers.length > 0 && (
                        <div className="supplier-grid">
                            {filteredSuppliers.map((supplier) => (
                                <article
                                    className="supplier-card"
                                    key={String(supplier.id)}
                                    onClick={() =>
                                        openSupplier(supplier)
                                    }
                                >
                                    <div className="supplier-card-top">
                                        <div className="supplier-avatar">
                                            {supplier.name
                                                .slice(0, 2)
                                                .toUpperCase()}
                                        </div>

                                        <div className="supplier-verified">
                                            <span />
                                            Active Supplier
                                        </div>
                                    </div>

                                    <h3>{supplier.name}</h3>

                                    <div className="supplier-location">
                                        <MapPin size={14} />
                                        <span>
                                            {supplier.location}
                                        </span>
                                    </div>

                                    <div className="supplier-meta">
                                        <div>
                                            <Package size={15} />
                                            <span>
                                                {supplier.products.length}{" "}
                                                products
                                            </span>
                                        </div>

                                        <div>
                                            <Store size={15} />
                                            <span>
                                                {supplier.totalStock.toLocaleString(
                                                    "en-IN"
                                                )}{" "}
                                                units
                                            </span>
                                        </div>
                                    </div>

                                    <div className="supplier-categories">
                                        {supplier.categories
                                            .slice(0, 3)
                                            .map((item) => (
                                                <span key={item}>
                                                    {item}
                                                </span>
                                            ))}

                                        {supplier.categories.length >
                                            3 && (
                                                <span>
                                                +
                                                    {supplier.categories
                                                            .length -
                                                        3}
                                            </span>
                                            )}
                                    </div>

                                    <button
                                        type="button"
                                        className="supplier-view-button"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            openSupplier(supplier);
                                        }}
                                    >
                                        View supplier
                                    </button>
                                </article>
                            ))}
                        </div>
                    )}

            </div>
        </AppShell>
    );
}