import React, { useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import UserLayout from "../components/UserLayout";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";

const SHIPPING_FEE = 30000;
const FREE_SHIPPING_THRESHOLD = 500000;

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, clearCart, syncCart, syncing } = useCart();
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (cartItems.length > 0) {
      syncCart();
    }
  }, [cartItems.length]);

  const handleCheckout = async () => {
  await syncCart();
  router.push("/checkout");
  };

  const { total, originalTotal, hasDiscount, shippingFee, finalTotal } = useMemo(() => {
    const total = cartItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1), 0
    );
    const originalTotal = cartItems.reduce(
      (sum, item) => sum + Number(item.originalPrice || item.price || 0) * (item.quantity || 1), 0
    );
    const hasDiscount = cartItems.some((item) => item.discount > 0);

    //  Tính phí vận chuyển
    const shippingFee = total >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const finalTotal = total + shippingFee;

    return { total, originalTotal, hasDiscount, shippingFee, finalTotal };
  }, [cartItems]);

  if (loading || !user || syncing) {
    return (
      <UserLayout title="Giỏ hàng">
        <div style={{ padding: "100px 0", textAlign: "center" }}>
          <p>Đang tải...</p>
        </div>
      </UserLayout>
    );
  }

  const onQtyChange = (item, next) => {
    const qty = Math.max(1, Math.floor(Number(next)) || 1);
    if (qty > item.countInStock) {
      toast.error(`Rất tiếc, chỉ còn ${item.countInStock} sản phẩm trong kho.`);
      return;
    }
    updateQuantity(item._id, qty);
  };

  return (
    <UserLayout title="Giỏ hàng">
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Giỏ hàng của bạn</h2>
            {cartItems.length > 0 && (
              <button className="btn-outline" onClick={clearCart}>Xoá tất cả</button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <div style={{ background: "#fff", padding: 40, borderRadius: "14px", boxShadow: "0 4px 20px rgba(0,0,0,.08)", textAlign: "center" }}>
              <p style={{ color: "var(--muted)", marginBottom: 20 }}>Giỏ hàng trống.</p>
              <Link href="/" className="btn-primary">Tiếp tục mua sắm</Link>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "80px 1fr 100px 160px 40px",
                      alignItems: "center",
                      gap: 20,
                      background: "#fff",
                      padding: 16,
                      borderRadius: "14px",
                      boxShadow: "0 4px 20px rgba(0,0,0,.08)"
                    }}
                  >
                    <Link href={`/products/${item.slug}`}>
                      <img
                        src={item.imageUrl || "https://via.placeholder.com/80"}
                        alt={item.name}
                        style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 12, background: "var(--bg)" }}
                      />
                    </Link>
                    <div style={{ wordWrap: "break-word" }}>
                      <Link href={`/products/${item.slug}`}>
                        <div style={{ fontWeight: 800 }}>{item.name}</div>
                      </Link>
                      <div style={{ color: "var(--muted)", fontSize: 13 }}>{item.brand?.name}</div>
                      {item.discount > 0 && (
                        <div style={{
                          fontSize: 11,
                          color: "#fff",
                          background: "var(--red)",
                          display: "inline-block",
                          padding: "2px 6px",
                          borderRadius: 4,
                          marginTop: 4,
                          fontWeight: 700
                        }}>
                          -{item.discount}%
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                      <div style={{ fontWeight: 900, color: "var(--red)", whiteSpace: "nowrap" }}>
                        {(Number(item.price) || 0).toLocaleString("vi-VN")} ₫
                      </div>
                      {item.discount > 0 && (
                        <div style={{ fontSize: 12, color: "var(--muted)", textDecoration: "line-through" }}>
                          {(Number(item.originalPrice || item.price) || 0).toLocaleString("vi-VN")} ₫
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                          className="btn-outline"
                          onClick={() => onQtyChange(item, (item.quantity || 1) - 1)}
                          disabled={(item.quantity || 1) <= 1}
                          aria-label="Giảm"
                          style={{ padding: "6px 12px", opacity: (item.quantity || 1) <= 1 ? 0.5 : 1 }}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          max={item.countInStock}
                          value={item.quantity || 1}
                          onChange={(e) => onQtyChange(item, e.target.value)}
                          style={{
                            width: 60,
                            textAlign: "center",
                            padding: "8px 10px",
                            borderRadius: 10,
                            border: "2px solid var(--border)"
                          }}
                        />
                        <button
                          className="btn-outline"
                          onClick={() => onQtyChange(item, (item.quantity || 1) + 1)}
                          disabled={(item.quantity || 1) >= (item.countInStock || 0)}
                          aria-label="Tăng"
                          style={{
                            padding: "6px 12px",
                            opacity: (item.quantity || 1) >= (item.countInStock || 0) ? 0.5 : 1
                          }}
                        >
                          +
                        </button>
                      </div>
                      <div style={{ fontSize: 11, color: "var(--muted)", textAlign: "center" }}>
                        Kho: {item.countInStock || 0}
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="btn-outline"
                      aria-label="Xoá sản phẩm"
                      style={{ padding: 8 }}
                    >
                      ✖
                    </button>
                  </div>
                ))}
              </div>

              <div
                style={{
                  background: "#fff",
                  padding: 20,
                  borderRadius: "14px",
                  boxShadow: "0 4px 20px rgba(0,0,0,.08)",
                  height: "fit-content",
                  position: "sticky",
                  top: 90
                }}
              >
                <h3 style={{ marginBottom: 10 }}>Tóm tắt đơn</h3>

                {hasDiscount && (
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "var(--muted)" }}>
                    <span>Giá gốc</span>
                    <span style={{ textDecoration: "line-through" }}>
                      {originalTotal.toLocaleString("vi-VN")} ₫
                    </span>
                  </div>
                )}

                {hasDiscount && (
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "var(--red)", fontWeight: 700 }}>
                    <span>Tiết kiệm</span>
                    <span>-{(originalTotal - total).toLocaleString("vi-VN")} ₫</span>
                  </div>
                )}

                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "var(--muted)" }}>
                  <span>Tạm tính</span>
                  <span>{total.toLocaleString("vi-VN")} ₫</span>
                </div>

                {/*  Phí vận chuyển */}
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "var(--muted)" }}>
                  <span>Phí vận chuyển</span>
                  {shippingFee === 0 ? (
                    <span style={{ color: "green", fontWeight: 700 }}>Miễn phí</span>
                  ) : (
                    <span>+{shippingFee.toLocaleString("vi-VN")} ₫</span>
                  )}
                </div>

                {/*  Thông báo còn thiếu bao nhiêu để miễn phí vận chuyển */}
                {shippingFee > 0 && (
                  <div style={{
                    fontSize: 12,
                    color: "var(--muted)",
                    background: "var(--bg)",
                    borderRadius: 8,
                    padding: "8px 10px",
                    marginBottom: 8,
                    textAlign: "center"
                  }}>
                    Mua thêm{" "}
                    <span style={{ color: "var(--red)", fontWeight: 700 }}>
                      {(FREE_SHIPPING_THRESHOLD - total).toLocaleString("vi-VN")} ₫
                    </span>{" "}
                    để được miễn phí vận chuyển
                  </div>
                )}

                <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "12px 0" }} />

                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: 18, marginBottom: 16 }}>
                  <span>Tổng cộng</span>
                  {/*  Tổng = tạm tính + phí vận chuyển */}
                  <span style={{ color: "var(--red)" }}>{finalTotal.toLocaleString("vi-VN")} ₫</span>
                </div>

                <button
                  className="btn-primary"
                  style={{ width: "100%", textAlign: "center" }}
                  onClick={handleCheckout}
                  disabled={syncing}
                >
                  {syncing ? "Đang kiểm tra..." : "Thanh toán ngay"}
                </button>
                <Link href="/" className="btn-outline" style={{ display: "block", textAlign: "center", marginTop: 10 }}>
                  Tiếp tục mua sắm
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </UserLayout>
  );
}