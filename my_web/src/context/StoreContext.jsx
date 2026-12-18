import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { StoreContext, useAuth } from "./contexts";

const GUEST_CART_KEY = "luxe_jewels_guest_cart";
const GUEST_WISHLIST_KEY = "luxe_jewels_guest_wishlist";

function readLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [backendHealth, setBackendHealth] = useState({
    status: "connecting...",
    driver: null,
    error: null,
  });
  const [backendRevision, setBackendRevision] = useState(0);
  const [categories, setCategories] = useState([]);
  const [cartItems, setCartItems] = useState(() => readLocalJson(GUEST_CART_KEY, []));
  const [wishlistItems, setWishlistItems] = useState(() =>
    readLocalJson(GUEST_WISHLIST_KEY, [])
  );
  const [toasts, setToasts] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const notify = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const data = await apiFetch("/api/categories");
      setCategories(data.categories || []);
    } catch {
      // Handled by backendHealth status indicator
    }
  }, []);

  const checkBackendHealth = useCallback(async () => {
    setBackendHealth((prev) => ({ ...prev, status: "connecting...", error: null }));
    try {
      const data = await apiFetch("/api/health");
      if (data?.status === "ok" && data?.database === "connected") {
        setBackendHealth({
          status: "connected",
          driver: data.driver || "sqlite",
          error: null,
        });
        setBackendRevision((r) => r + 1);
        await loadCategories();
      } else {
        setBackendHealth({
          status: "backend not reachable",
          driver: null,
          error: "Database not ready",
        });
      }
    } catch (err) {
      setBackendHealth({
        status: "backend not reachable",
        driver: null,
        error: err.message,
      });
    }
  }, [loadCategories]);

  useEffect(() => {
    let active = true;

    apiFetch("/api/health")
      .then((data) => {
        if (!active) return;
        if (data?.status === "ok" && data?.database === "connected") {
          setBackendHealth({
            status: "connected",
            driver: data.driver || "sqlite",
            error: null,
          });
        } else {
          setBackendHealth({
            status: "backend not reachable",
            driver: null,
            error: "Database not ready",
          });
        }
      })
      .catch((err) => {
        if (active) {
          setBackendHealth({
            status: "backend not reachable",
            driver: null,
            error: err.message,
          });
        }
      });

    apiFetch("/api/categories")
      .then((data) => {
        if (active) setCategories(data.categories || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function syncUserCollections() {
      if (isAuthenticated) {
        try {
          const guestCart = readLocalJson(GUEST_CART_KEY, []);
          if (guestCart.length > 0) {
            const merged = await apiFetch("/api/cart/merge", {
              method: "POST",
              body: JSON.stringify({ items: guestCart }),
            });
            if (active) setCartItems(merged.items || []);
            localStorage.removeItem(GUEST_CART_KEY);
          } else {
            const cartRes = await apiFetch("/api/cart");
            if (active) setCartItems(cartRes.items || []);
          }

          const wishlistRes = await apiFetch("/api/wishlist");
          if (active) setWishlistItems(wishlistRes.items || []);
        } catch {
          // Keep current state on transient failure
        }
      } else {
        setCartItems(readLocalJson(GUEST_CART_KEY, []));
        setWishlistItems(readLocalJson(GUEST_WISHLIST_KEY, []));
      }
    }

    syncUserCollections();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const addToCart = async (product, quantity = 1, selectedSize = null) => {
    const size = selectedSize || (product.sizes && product.sizes[0]) || "Standard";
    const qty = Math.max(1, Number(quantity) || 1);

    if (isAuthenticated) {
      const data = await apiFetch("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({
          product_id: product.id,
          quantity: qty,
          selected_size: size,
        }),
      });
      setCartItems(data.items || []);
      notify(`${product.name} added to your bag.`);
      return;
    }

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.product_id === product.id && item.selected_size === size
      );
      let next;
      if (idx >= 0) {
        next = prev.map((item, i) =>
          i === idx
            ? {
                ...item,
                quantity: Math.min(product.stock || 99, item.quantity + qty),
              }
            : item
        );
      } else {
        next = [
          ...prev,
          {
            id: `guest-${product.id}-${size}`,
            product_id: product.id,
            quantity: Math.min(product.stock || 99, qty),
            selected_size: size,
            name: product.name,
            slug: product.slug,
            price: Number(product.price),
            original_price: product.original_price ? Number(product.original_price) : null,
            image_url: product.image_url,
            stock: product.stock,
            material: product.material || "",
          },
        ];
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
      return next;
    });
    notify(`${product.name} added to your bag.`);
  };

  const updateCartQuantity = async (itemId, quantity) => {
    if (isAuthenticated) {
      const data = await apiFetch(`/api/cart/items/${itemId}`, {
        method: "PUT",
        body: JSON.stringify({ quantity }),
      });
      setCartItems(data.items || []);
      return;
    }

    setCartItems((prev) => {
      const next =
        quantity <= 0
          ? prev.filter((item) => item.id !== itemId)
          : prev.map((item) =>
              item.id === itemId
                ? { ...item, quantity: Math.min(item.stock || 99, quantity) }
                : item
            );
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
      return next;
    });
  };

  const removeFromCart = async (itemId) => {
    if (isAuthenticated) {
      const data = await apiFetch(`/api/cart/items/${itemId}`, { method: "DELETE" });
      setCartItems(data.items || []);
      notify("Item removed from bag.");
      return;
    }

    setCartItems((prev) => {
      const next = prev.filter((item) => item.id !== itemId);
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
      return next;
    });
    notify("Item removed from bag.");
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      await apiFetch("/api/cart", { method: "DELETE" });
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
    setCartItems([]);
  };

  const isInWishlist = (productId) =>
    wishlistItems.some((item) => Number(item.id) === Number(productId));

  const toggleWishlist = async (product) => {
    if (isAuthenticated) {
      const data = await apiFetch("/api/wishlist/toggle", {
        method: "POST",
        body: JSON.stringify({ product_id: product.id }),
      });
      setWishlistItems(data.items || []);
      notify(data.message);
      return;
    }

    setWishlistItems((prev) => {
      const exists = prev.some((item) => Number(item.id) === Number(product.id));
      const next = exists
        ? prev.filter((item) => Number(item.id) !== Number(product.id))
        : [product, ...prev];
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
      notify(exists ? "Removed from wishlist." : "Saved to wishlist.");
      return next;
    });
  };

  const cartCount = cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );
  const cartSavings = cartItems.reduce((sum, item) => {
    const orig = item.original_price ? Number(item.original_price) : Number(item.price);
    return sum + Math.max(0, orig - Number(item.price)) * Number(item.quantity);
  }, 0);
  const shippingFee = cartSubtotal === 0 || cartSubtotal >= 10000 ? 0 : 499;
  const cartTotal = cartSubtotal + shippingFee;

  return (
    <StoreContext.Provider
      value={{
        backendHealth,
        backendRevision,
        checkBackendHealth,
        categories,
        loadCategories,
        cartItems,
        cartCount,
        cartSubtotal,
        cartSavings,
        shippingFee,
        cartTotal,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlistItems,
        isInWishlist,
        toggleWishlist,
        notify,
        quickViewProduct,
        setQuickViewProduct,
      }}
    >
      {children}

      {toasts.length > 0 && (
        <div className="luxe-toast-container" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`luxe-toast ${t.type === "error" ? "error" : ""}`}>
              {t.message}
            </div>
          ))}
        </div>
      )}
    </StoreContext.Provider>
  );
}
