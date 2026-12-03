import { useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    Building2,
    MapPin,
    Package,
    ShoppingBag,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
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

export default function SupplierDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/products");

                const data = Array.isArray(response.data)
                    ? response.data
                    : response.data?.content || [];

                const decodedId = decodeURIComponent(id);

                const supplierProducts = data.filter(
                    (product) =>
                        String(getSupplierId(product)) ===
                        String(decodedId)
                );

                setProducts(supplierProducts);
            } catch (err) {
                console.error(
                    "Failed to load supplier details:",
                    err
                );

                setError(
                    err?.response?.data?.message ||
                    err?.response?.data?.error ||
                    "Unable to load supplier."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProducts();
    }, [id]);

    const supplier = useMemo(() => {
        if (products.length === 0) {
            return null;
        }

        const first = products[0];

        return {
            name: getSupplierName(first),
            location:
                first.location ||
                first.supplierLocation ||
                "Location not available",
        };
    }, [products]);

    const totalStock = useMemo(
        () =>
            products.reduce(
                (total, product) =>
                    total + Number(product.quantity || 0),
                0
            ),
        [products]
    );

    if (loading) {
        return (
            <AppShell title="Supplier">
                <div className="supplier-details-loading">
                    Loading supplier...
                </div>
            </AppShell>
        );
    }

    if (error || !supplier) {
        return (
            <AppShell title="Supplier">
                <div className="suppliers-state suppliers-error">
                    <Building2 size={30} />

                    <h3>Supplier not found</h3>

                    <p>
                        {error ||
                            "This supplier does not have any available products."}
                    </p>

                    <button
                        className="btn btn-secondary"
                        onClick={() => navigate("/suppliers")}
                    >
                        <ArrowLeft size={15} />
                        Back to suppliers
                    </button>
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell
            title={supplier.name}
            subtitle="Supplier profile and available wholesale products."
            actions={
                <button
                    className="btn btn-secondary"
                    onClick={() => navigate("/suppliers")}
                >
                    <ArrowLeft size={15} />
                    Suppliers
                </button>
            }
        >
            <div className="supplier-details-page">

                <section className="supplier-details-hero">

                    <div className="supplier-details-avatar">
                        {supplier.name
                            .slice(0, 2)
                            .toUpperCase()}
                    </div>

                    <div className="supplier-details-main">
                        <div className="supplier-details-title">
                            <h2>{supplier.name}</h2>

                            <span className="supplier-verified">
                                <span />
                                Active Supplier
                            </span>
                        </div>

                        <div className="supplier-location">
                            <MapPin size={15} />
                            {supplier.location}
                        </div>
                    </div>

                </section>

                <section className="supplier-details-stats">

                    <div>
                        <Package size={18} />
                        <span>Products</span>
                        <strong>{products.length}</strong>
                    </div>

                    <div>
                        <ShoppingBag size={18} />
                        <span>Available Units</span>
                        <strong>
                            {totalStock.toLocaleString("en-IN")}
                        </strong>
                    </div>

                </section>

                <section className="supplier-products-section">

                    <div className="supplier-section-heading">
                        <div>
                            <h3>Product Catalog</h3>
                            <p>
                                Products currently available from
                                this supplier.
                            </p>
                        </div>
                    </div>

                    <div className="supplier-product-grid">
                        {products.map((product) => (
                            <article
                                className="supplier-product-card"
                                key={product.id}
                                onClick={() =>
                                    navigate(
                                        `/products/${product.id}`
                                    )
                                }
                            >
                                <div className="supplier-product-image">
                                    <Package size={28} />
                                </div>

                                <div className="supplier-product-content">
                                    <span className="supplier-product-category">
                                        {product.category ||
                                            "General"}
                                    </span>

                                    <h4>{product.name}</h4>

                                    <p>
                                        {product.description ||
                                            "Wholesale product"}
                                    </p>

                                    <div className="supplier-product-bottom">
                                        <strong>
                                            ₹
                                            {Number(
                                                product.price || 0
                                            ).toLocaleString(
                                                "en-IN"
                                            )}
                                        </strong>

                                        <span>
                                            {Number(
                                                product.quantity || 0
                                            ).toLocaleString(
                                                "en-IN"
                                            )}{" "}
                                            units
                                        </span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                </section>

            </div>
        </AppShell>
    );
}