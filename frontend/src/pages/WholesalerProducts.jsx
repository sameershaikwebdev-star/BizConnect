import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Package,
    MapPin,
    IndianRupee,
    Boxes,
    X,
    Loader2,
    AlertCircle,
    RefreshCw,
    ImagePlus,
    Image as ImageIcon,
} from "lucide-react";

import AppShell from "../components/AppShell";
import api from "../services/api";

function getUser() {
    try {
        return JSON.parse(localStorage.getItem("bizconnectUser") || "null");
    } catch {
        return null;
    }
}

function formatCurrency(value) {
    const amount = Number(value || 0);

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(amount);
}

const EMPTY_FORM = {
    name: "",
    description: "",
    price: "",
    quantity: "",
    category: "",
    location: "",
};

export default function WholesalerProducts() {
    const user = getUser();

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const [form, setForm] = useState(EMPTY_FORM);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    useEffect(() => {
        return () => {
            if (imagePreview.startsWith("blob:")) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    const loadProducts = async () => {
        if (!user?.id) {
            setError("Wholesaler session not found.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await api.get("/products");

            const data = Array.isArray(response.data)
                ? response.data
                : [];

            /*
             * Backend ProductResponse may expose supplierId.
             * Filter products belonging to the logged-in wholesaler.
             */
            const ownProducts = data.filter((product) => {
                const supplierId =
                    product.supplierId ??
                    product.supplier?.id ??
                    product.wholesalerId;

                return String(supplierId) === String(user.id);
            });

            setProducts(ownProducts);
        } catch (err) {
            console.error("Failed to load products:", err);

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to load your products."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const filteredProducts = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return products;
        }

        return products.filter((product) => {
            return (
                String(product.name || "")
                    .toLowerCase()
                    .includes(query) ||
                String(product.category || "")
                    .toLowerCase()
                    .includes(query) ||
                String(product.description || "")
                    .toLowerCase()
                    .includes(query) ||
                String(product.location || "")
                    .toLowerCase()
                    .includes(query)
            );
        });
    }, [products, search]);

    const totalStock = useMemo(() => {
        return products.reduce(
            (total, product) =>
                total + Number(product.quantity || 0),
            0
        );
    }, [products]);

    const totalValue = useMemo(() => {
        return products.reduce(
            (total, product) =>
                total +
                Number(product.price || 0) *
                Number(product.quantity || 0),
            0
        );
    }, [products]);

    const openAddModal = () => {
        setEditingProduct(null);
        setForm(EMPTY_FORM);
        setSelectedImage(null);
        setImagePreview("");
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);

        setSelectedImage(null);
        setImagePreview(product.imageUrl || "");
        setForm({
            name: product.name || "",
            description: product.description || "",
            price: product.price ?? "",
            quantity: product.quantity ?? "",
            category: product.category || "",
            location: product.location || "",
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingProduct(null);
        setForm(EMPTY_FORM);
        setSelectedImage(null);
        setImagePreview("");
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            setError("Choose a JPG, PNG or WebP image.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image must be 5 MB or smaller.");
            event.target.value = "";
            return;
        }

        setError("");
        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const validateForm = () => {
        if (!form.name.trim()) {
            return "Product name is required.";
        }

        if (
            form.price === "" ||
            !Number.isFinite(Number(form.price)) ||
            Number(form.price) <= 0
        ) {
            return "Price must be greater than 0.";
        }

        if (
            form.quantity === "" ||
            !Number.isFinite(Number(form.quantity)) ||
            Number(form.quantity) < 0
        ) {
            return "Quantity cannot be negative.";
        }

        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!user?.id) {
            setError("Wholesaler session not found.");
            return;
        }

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        const payload = {
            supplierId: user.id,
            name: form.name.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            quantity: Number(form.quantity),
            category: form.category.trim(),
            location: form.location.trim(),
        };

        setSaving(true);

        try {
            const productResponse = editingProduct
                ? await api.put(`/products/${editingProduct.id}`, payload)
                : await api.post("/products", payload);

            const savedProduct = productResponse.data;

            if (selectedImage) {
                const imageData = new FormData();
                imageData.append("file", selectedImage);

                try {
                    await api.post(
                        `/products/${savedProduct.id}/image`,
                        imageData,
                        { headers: { "Content-Type": "multipart/form-data" } }
                    );
                } catch (imageError) {
                    console.error("Product image upload failed:", imageError);
                    setShowModal(false);
                    setEditingProduct(null);
                    setForm(EMPTY_FORM);
                    setSelectedImage(null);
                    setImagePreview("");
                    await loadProducts();
                    setError(
                        imageError?.response?.data?.message ||
                        "Product details were saved, but the image upload failed. Open Edit Product to retry the image upload."
                    );
                    return;
                }
            }

            setSuccess(
                editingProduct
                    ? "Product updated successfully."
                    : "Product added successfully."
            );

            setShowModal(false);
            setEditingProduct(null);
            setForm(EMPTY_FORM);
            setSelectedImage(null);
            setImagePreview("");

            await loadProducts();
        } catch (err) {
            console.error("Product save failed:", err);

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to save the product."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (product) => {
        if (!user?.id) {
            setError("Wholesaler session not found.");
            return;
        }

        const confirmed = window.confirm(
            `Delete "${product.name}"?\n\nThis action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        setDeletingId(product.id);
        setError("");
        setSuccess("");

        try {
            await api.delete(
                `/products/${product.id}?supplierId=${user.id}`
            );

            setProducts((previous) =>
                previous.filter(
                    (item) => item.id !== product.id
                )
            );

            setSuccess("Product deleted successfully.");
        } catch (err) {
            console.error("Product deletion failed:", err);

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to delete the product."
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <AppShell>
            <div className="page-container wholesaler-products-page">
                {/* Header */}
                <div className="products-management-header">
                    <div>
                        <div className="eyebrow">
                            WHOLESALER INVENTORY
                        </div>

                        <h1>My Products</h1>

                        <p>
                            Manage your wholesale product catalogue,
                            pricing and available stock.
                        </p>
                    </div>

                    <button
                        className="primary-btn"
                        onClick={openAddModal}
                    >
                        <Plus size={18} />
                        Add Product
                    </button>
                </div>

                {/* Alerts */}
                {error && (
                    <div className="cart-alert cart-alert-error">
                        <AlertCircle size={18} />
                        <span>{error}</span>

                        <button
                            className="alert-close-btn"
                            onClick={() => setError("")}
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {success && (
                    <div className="cart-alert cart-alert-success">
                        <span>{success}</span>

                        <button
                            className="alert-close-btn"
                            onClick={() => setSuccess("")}
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Stats */}
                <div className="product-management-stats">
                    <div className="management-stat-card">
                        <div className="management-stat-icon">
                            <Package size={20} />
                        </div>

                        <div>
                            <span>Total Products</span>
                            <strong>{products.length}</strong>
                        </div>
                    </div>

                    <div className="management-stat-card">
                        <div className="management-stat-icon">
                            <Boxes size={20} />
                        </div>

                        <div>
                            <span>Total Stock</span>
                            <strong>{totalStock}</strong>
                        </div>
                    </div>

                    <div className="management-stat-card">
                        <div className="management-stat-icon">
                            <IndianRupee size={20} />
                        </div>

                        <div>
                            <span>Inventory Value</span>
                            <strong>
                                {formatCurrency(totalValue)}
                            </strong>
                        </div>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="product-management-toolbar">
                    <div className="management-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search your products..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />

                        {search && (
                            <button
                                className="search-clear-btn"
                                onClick={() => setSearch("")}
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <button
                        className="refresh-btn"
                        onClick={loadProducts}
                        disabled={loading}
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Products */}
                {loading ? (
                    <div className="management-loading">
                        <Loader2 size={30} className="spin" />
                        <p>Loading your products...</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="management-empty">
                        <div className="management-empty-icon">
                            <Package size={38} />
                        </div>

                        {products.length === 0 ? (
                            <>
                                <h2>No products yet</h2>

                                <p>
                                    Add your first wholesale product to make it
                                    available to retailers.
                                </p>

                                <button
                                    className="primary-btn"
                                    onClick={openAddModal}
                                >
                                    <Plus size={17} />
                                    Add Your First Product
                                </button>
                            </>
                        ) : (
                            <>
                                <h2>No matching products</h2>

                                <p>
                                    Try changing your search term.
                                </p>

                                <button
                                    className="secondary-btn"
                                    onClick={() => setSearch("")}
                                >
                                    Clear Search
                                </button>
                            </>
                        )}
                    </div>
                ) : (
                    <div className="products-management-card">
                        {/* Desktop Table */}
                        <div className="products-table-wrapper">
                            <table className="products-management-table">
                                <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Location</th>
                                    <th>Actions</th>
                                </tr>
                                </thead>

                                <tbody>
                                {filteredProducts.map((product) => {
                                    const stock = Number(
                                        product.quantity || 0
                                    );

                                    const stockClass =
                                        stock === 0
                                            ? "stock-out"
                                            : stock <= 10
                                                ? "stock-low"
                                                : "stock-good";

                                    return (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="management-product-name">
                                                    <div className="management-product-icon">
                                                        {product.imageUrl ? (
                                                            <img src={product.imageUrl} alt={product.name} />
                                                        ) : (
                                                            <Package size={19} />
                                                        )}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {product.name}
                                                        </strong>

                                                        {product.description && (
                                                            <span>
                                  {product.description}
                                </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                          <span className="category-pill">
                            {product.category ||
                                "Uncategorized"}
                          </span>
                                            </td>

                                            <td>
                                                <strong>
                                                    {formatCurrency(
                                                        product.price
                                                    )}
                                                </strong>
                                            </td>

                                            <td>
                          <span
                              className={`stock-pill ${stockClass}`}
                          >
                            {stock} units
                          </span>
                                            </td>

                                            <td>
                                                {product.location ? (
                                                    <span className="location-text">
                              <MapPin size={14} />
                                                        {product.location}
                            </span>
                                                ) : (
                                                    <span className="muted-text">
                              —
                            </span>
                                                )}
                                            </td>

                                            <td>
                                                <div className="management-actions">
                                                    <button
                                                        className="edit-product-btn"
                                                        onClick={() =>
                                                            openEditModal(product)
                                                        }
                                                        disabled={
                                                            deletingId === product.id
                                                        }
                                                        title="Edit product"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        className="delete-product-btn"
                                                        onClick={() =>
                                                            handleDelete(product)
                                                        }
                                                        disabled={
                                                            deletingId === product.id
                                                        }
                                                        title="Delete product"
                                                    >
                                                        {deletingId === product.id ? (
                                                            <Loader2
                                                                size={16}
                                                                className="spin"
                                                            />
                                                        ) : (
                                                            <Trash2 size={16} />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="products-management-mobile">
                            {filteredProducts.map((product) => {
                                const stock = Number(
                                    product.quantity || 0
                                );

                                const stockClass =
                                    stock === 0
                                        ? "stock-out"
                                        : stock <= 10
                                            ? "stock-low"
                                            : "stock-good";

                                return (
                                    <div
                                        className="management-mobile-product"
                                        key={product.id}
                                    >
                                        <div className="mobile-product-heading">
                                            <div className="management-product-icon">
                                                {product.imageUrl ? (
                                                    <img src={product.imageUrl} alt={product.name} />
                                                ) : (
                                                    <Package size={19} />
                                                )}
                                            </div>

                                            <div>
                                                <h3>{product.name}</h3>

                                                <span>
                          {product.category ||
                              "Uncategorized"}
                        </span>
                                            </div>
                                        </div>

                                        {product.description && (
                                            <p className="mobile-product-description">
                                                {product.description}
                                            </p>
                                        )}

                                        <div className="mobile-product-grid">
                                            <div>
                                                <span>Price</span>
                                                <strong>
                                                    {formatCurrency(
                                                        product.price
                                                    )}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>Stock</span>
                                                <strong
                                                    className={stockClass}
                                                >
                                                    {stock}
                                                </strong>
                                            </div>
                                        </div>

                                        {product.location && (
                                            <div className="mobile-product-location">
                                                <MapPin size={14} />
                                                {product.location}
                                            </div>
                                        )}

                                        <div className="mobile-product-actions">
                                            <button
                                                className="edit-product-btn"
                                                onClick={() =>
                                                    openEditModal(product)
                                                }
                                            >
                                                <Pencil size={16} />
                                                Edit
                                            </button>

                                            <button
                                                className="delete-product-btn"
                                                onClick={() =>
                                                    handleDelete(product)
                                                }
                                                disabled={
                                                    deletingId === product.id
                                                }
                                            >
                                                {deletingId === product.id ? (
                                                    <Loader2
                                                        size={16}
                                                        className="spin"
                                                    />
                                                ) : (
                                                    <Trash2 size={16} />
                                                )}
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Modal */}
                {showModal && (
                    <div
                        className="product-modal-backdrop"
                        onMouseDown={(event) => {
                            if (
                                event.target === event.currentTarget &&
                                !saving
                            ) {
                                closeModal();
                            }
                        }}
                    >
                        <div className="product-modal">
                            <div className="product-modal-header">
                                <div>
                  <span className="eyebrow">
                    PRODUCT CATALOGUE
                  </span>

                                    <h2>
                                        {editingProduct
                                            ? "Edit Product"
                                            : "Add Product"}
                                    </h2>

                                    <p>
                                        {editingProduct
                                            ? "Update your product details and inventory."
                                            : "Add a product to your wholesale catalogue."}
                                    </p>
                                </div>

                                <button
                                    className="modal-close-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form
                                className="product-form"
                                onSubmit={handleSubmit}
                            >
                                <div className="form-field full">
                                    <label htmlFor="name">
                                        Product Name *
                                    </label>

                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        placeholder="e.g. Premium Basmati Rice"
                                        value={form.name}
                                        onChange={handleChange}
                                        disabled={saving}
                                        maxLength={150}
                                    />
                                </div>

                                <div className="form-field full">
                                    <label htmlFor="description">
                                        Description
                                    </label>

                                    <textarea
                                        id="description"
                                        name="description"
                                        placeholder="Describe the product..."
                                        value={form.description}
                                        onChange={handleChange}
                                        disabled={saving}
                                        rows={4}
                                        maxLength={1000}
                                    />
                                </div>

                                <div className="form-field full">
                                    <label htmlFor="product-image">
                                        Product Image (JPG, PNG or WebP · max 5 MB)
                                    </label>
                                    <div className="product-image-upload">
                                        <div className="product-image-preview">
                                            {imagePreview ? (
                                                <img src={imagePreview} alt="Product preview" />
                                            ) : (
                                                <ImageIcon size={32} />
                                            )}
                                        </div>
                                        <div className="product-image-upload-controls">
                                            <input
                                                id="product-image"
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={handleImageChange}
                                                disabled={saving}
                                            />
                                            <small>
                                                {selectedImage
                                                    ? selectedImage.name
                                                    : editingProduct?.imageUrl
                                                        ? "Choose a new image to replace the current one."
                                                        : "Choose a clear product photo. Retailers will see this image."}
                                            </small>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-field">
                                        <label htmlFor="price">
                                            Price (₹) *
                                        </label>

                                        <input
                                            id="price"
                                            name="price"
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={form.price}
                                            onChange={handleChange}
                                            disabled={saving}
                                        />
                                    </div>

                                    <div className="form-field">
                                        <label htmlFor="quantity">
                                            Available Quantity *
                                        </label>

                                        <input
                                            id="quantity"
                                            name="quantity"
                                            type="number"
                                            min="0"
                                            step="1"
                                            placeholder="0"
                                            value={form.quantity}
                                            onChange={handleChange}
                                            disabled={saving}
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-field">
                                        <label htmlFor="category">
                                            Category
                                        </label>

                                        <input
                                            id="category"
                                            name="category"
                                            type="text"
                                            placeholder="e.g. Grocery"
                                            value={form.category}
                                            onChange={handleChange}
                                            disabled={saving}
                                            maxLength={100}
                                        />
                                    </div>

                                    <div className="form-field">
                                        <label htmlFor="location">
                                            Location
                                        </label>

                                        <input
                                            id="location"
                                            name="location"
                                            type="text"
                                            placeholder="e.g. Guntur, AP"
                                            value={form.location}
                                            onChange={handleChange}
                                            disabled={saving}
                                            maxLength={150}
                                        />
                                    </div>
                                </div>

                                <div className="product-form-footer">
                                    <button
                                        type="button"
                                        className="secondary-btn"
                                        onClick={closeModal}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="primary-btn"
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <Loader2
                                                    size={17}
                                                    className="spin"
                                                />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                {editingProduct ? (
                                                    <Pencil size={17} />
                                                ) : (
                                                    <Plus size={17} />
                                                )}

                                                {editingProduct
                                                    ? "Update Product"
                                                    : "Add Product"}
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    );
}