import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { fetchJSON } from "../lib/api";
import { toast } from "react-hot-toast";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const { user, loading } = useAuth();

  // Đợi auth xong mới load localStorage
  useEffect(() => {
    if (loading) return;
    if (!user) {
      setCartItems([]);
      return;
    }
    const savedCart = localStorage.getItem(`cart_${user.id}`);
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error("Lỗi đọc giỏ hàng:", e);
      }
    }
  }, [user, loading]);

  // Save cart vào localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem(`cart_${user.id}`, JSON.stringify(cartItems));
    }
  }, [cartItems, user]);

  const syncCart = useCallback(async () => {
    if (!user) return;

    let currentItems = [];
    setCartItems((prev) => { currentItems = prev; return prev; });
    await new Promise((r) => setTimeout(r, 0));
    if (!currentItems.length) return;

    setSyncing(true);
    try {
      const ids = currentItems.map((i) => i._id).join(",");

      // Thêm cache-busting
      const freshProducts = await fetchJSON(
        `/api/products?ids=${ids}&_t=${Date.now()}`,
        {
          headers: {
            "Cache-Control": "no-cache",
            "Pragma": "no-cache"
          }
        }
      );

      if (!Array.isArray(freshProducts)) return;

      setCartItems((prev) =>
        prev.map((item) => {
          const fresh = freshProducts.find((p) => p._id === item._id);
          if (!fresh) return item;

          const freshPrice = fresh.discount > 0
            ? Math.round(fresh.price * (1 - fresh.discount / 100))
            : fresh.price;

          if (freshPrice !== item.price) {
            toast(`Giá "${item.name}" đã thay đổi`, { icon: "⚠️" });
          }

          const safeQty = Math.min(item.quantity, fresh.countInStock || 0);
          if (safeQty < item.quantity) {
            toast.error(`"${item.name}" chỉ còn ${fresh.countInStock} sản phẩm`);
          }

          return {
            ...item,
            price: freshPrice,
            originalPrice: fresh.price,
            discount: fresh.discount,
            countInStock: fresh.countInStock,
            quantity: Math.max(1, safeQty),
          };
        })
      );
    } catch (e) {
      console.error("Lỗi sync giỏ hàng:", e);
    } finally {
      setSyncing(false);
    }
  }, [user]);

  const calcFinalPrice = (product) =>
    product.discount > 0
      ? Math.round(product.price * (1 - product.discount / 100))
      : product.price;

  const addToCart = (product, qty = 1) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!");
      return;
    }

    const safeQty = Math.max(1, Math.floor(Number(qty)) || 1);
    const finalPrice = calcFinalPrice(product);

    setCartItems((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        const newQty = existing.quantity + safeQty;
        if (newQty > product.countInStock) {
          toast.error(`Rất tiếc, chỉ còn ${product.countInStock} sản phẩm trong kho.`);
          return prev;
        }
        toast.success(`Đã cập nhật số lượng ${product.name}!`);
        return prev.map((item) =>
          item._id === product._id
            ? { ...item, quantity: newQty, price: finalPrice, originalPrice: product.price }
            : item
        );
      }

      if (safeQty > product.countInStock) {
        toast.error(`Rất tiếc, chỉ còn ${product.countInStock} sản phẩm trong kho.`);
        return prev;
      }

      toast.success(`Đã thêm ${product.name} vào giỏ hàng!`);
      return [
        ...prev,
        { ...product, quantity: safeQty, price: finalPrice, originalPrice: product.price },
      ];
    });
  };

  const removeFromCart = (id) =>
    setCartItems((prev) => prev.filter((item) => item._id !== id));

  const updateQuantity = (id, qty) => {
    const safeQty = Math.max(1, Math.floor(Number(qty)) || 1);
    setCartItems((prev) =>
      prev.map((item) =>
        item._id === id
          ? { ...item, quantity: Math.min(safeQty, item.countInStock || 0) }
          : item
      )
    );
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        syncCart,
        syncing,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);