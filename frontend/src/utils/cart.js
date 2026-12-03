const CART_KEY = "bizconnectCart";

export function getCart() {
    try {
        const stored = localStorage.getItem(CART_KEY);

        if (!stored) {
            return [];
        }

        const parsed = JSON.parse(stored);

        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Failed to read cart:", error);
        return [];
    }
}

export function saveCart(cart) {
    localStorage.setItem(
        CART_KEY,
        JSON.stringify(cart)
    );

    window.dispatchEvent(
        new CustomEvent("bizconnect-cart-updated")
    );
}

export function addToCart(product, quantity) {
    const cart = getCart();

    const existingIndex = cart.findIndex(
        (item) =>
            Number(item.productId) ===
            Number(product.id)
    );

    if (existingIndex >= 0) {
        const existing = cart[existingIndex];

        cart[existingIndex] = {
            ...existing,
            quantity:
                Number(existing.quantity) +
                Number(quantity),
        };
    } else {
        cart.push({
            productId: product.id,
            name: product.name,
            category: product.category,
            description: product.description,
            price: Number(product.price || 0),
            availableQuantity:
                Number(product.quantity || 0),
            supplierName:
                product.businessName ||
                product.supplierName ||
                "Supplier",
            quantity: Number(quantity),
        });
    }

    saveCart(cart);

    return cart;
}

export function updateCartQuantity(
    productId,
    quantity
) {
    const cart = getCart();

    const updated = cart.map((item) => {
        if (
            Number(item.productId) ===
            Number(productId)
        ) {
            return {
                ...item,
                quantity: Number(quantity),
            };
        }

        return item;
    });

    saveCart(updated);

    return updated;
}

export function removeFromCart(productId) {
    const cart = getCart();

    const updated = cart.filter(
        (item) =>
            Number(item.productId) !==
            Number(productId)
    );

    saveCart(updated);

    return updated;
}

export function clearCart() {
    localStorage.removeItem(CART_KEY);

    window.dispatchEvent(
        new CustomEvent("bizconnect-cart-updated")
    );
}

export function getCartCount() {
    return getCart().reduce(
        (total, item) =>
            total + Number(item.quantity || 0),
        0
    );
}

export function getCartSubtotal() {
    return getCart().reduce(
        (total, item) =>
            total +
            Number(item.price || 0) *
            Number(item.quantity || 0),
        0
    );
}