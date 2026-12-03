import { useEffect, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getCartCount } from "../utils/cart";

export default function CartBadge() {
    const navigate = useNavigate();

    const [count, setCount] = useState(() => getCartCount());

    useEffect(() => {
        const updateCartCount = () => {
            setCount(getCartCount());
        };

        window.addEventListener(
            "bizconnect-cart-updated",
            updateCartCount
        );

        return () => {
            window.removeEventListener(
                "bizconnect-cart-updated",
                updateCartCount
            );
        };
    }, []);

    return (
        <button
            className="topbar-icon-button cart-badge-button"
            onClick={() => navigate("/cart")}
            title="Shopping cart"
        >
            <ShoppingCart size={19} />

            {count > 0 && (
                <span className="cart-count-badge">
          {count > 99 ? "99+" : count}
        </span>
            )}
        </button>
    );
}