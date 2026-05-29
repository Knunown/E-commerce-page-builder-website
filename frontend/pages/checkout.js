import React, { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import UserLayout from "../components/UserLayout";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { fetchJSON } from "../lib/api";
import { toast } from "react-hot-toast";

const SHIPPING_FEE = 30000;
const FREE_SHIPPING_THRESHOLD = 500000;

export default function CheckoutPage() {
  const { cartItems, clearCart } = useCart();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    country: "Việt Nam",
    note: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || "",
        email: user.email || ""
      }));

      const loadFullProfile = async () => {
        try {
          const profile = await fetchJSON("/api/profile");
          setFormData(prev => ({
            ...prev,
            phone: profile.phone || prev.phone,
            address: profile.address || prev.address
          }));
        } catch (error) {
          console.error("Lỗi tải profile:", error);
        }
      };
      loadFullProfile();
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && cartItems.length === 0) {
      router.push("/cart");
    }
  }, [cartItems, authLoading, router]);

  //  Tính đầy đủ: tạm tính, giá gốc, tiết kiệm, ship, tổng cuối
  const { total, originalTotal, hasDiscount, shippingFee, finalTotal } = useMemo(() => {
    const total = cartItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1), 0
    );
    const originalTotal = cartItems.reduce(
      (sum, item) => sum + Number(item.originalPrice || item.price || 0) * (item.quantity || 1), 0
    );
    const hasDiscount = cartItems.some((item) => item.discount > 0);
    const shippingFee = total >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const finalTotal = total + shippingFee;
    return { total, originalTotal, hasDiscount, shippingFee, finalTotal };
  }, [cartItems]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error("Vui lòng đăng nhập để đặt hàng!");
      router.push("/login?redirect=/checkout");
      return;
    }

    if (cartItems.length === 0) return;

    setIsSubmitting(true);
    try {
      const orderData = {
        items: cartItems.map(item => ({
          product: item._id,
          quantity: item.quantity,
          price: item.price,
          originalPrice: item.originalPrice || item.price,
          discount: item.discount || 0
        })),
        //  Tổng tiền đã bao gồm phí ship
        totalAmount: finalTotal,
        shippingFee,
        shippingAddress: {
          address: formData.address,
          city: formData.city,
          country: formData.country
        },
        paymentMethod: "COD",
        phone: formData.phone,
        note: formData.note
      };

      await fetchJSON("/api/orders", {
        method: "POST",
        body: JSON.stringify(orderData)
      });

      toast.success("Đặt hàng thành công!");
      clearCart();
      router.push("/");
    } catch (error) {
      console.error("Lỗi đặt hàng:", error);
      toast.error("Có lỗi xảy ra khi đặt hàng: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <UserLayout>Đang tải...</UserLayout>;

  return (
    <UserLayout title="Thanh toán">
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Thanh toán</h2>
            <Link href="/cart" className="btn-outline">← Quay lại giỏ hàng</Link>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 }}>
            <div style={{ background: "#fff", padding: 20, borderRadius: 14, boxShadow: "0 4px 20px rgba(0,0,0,.08)" }}>
              <h3 style={{ marginBottom: 14 }}>Thông tin nhận hàng</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Họ và tên"
                  style={inputStyle}
                  required
                />
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Số điện thoại"
                  style={inputStyle}
                  required
                />
                <input
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Email"
                  style={inputStyle}
                  required
                />
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="Tỉnh/Thành phố"
                  style={inputStyle}
                  required
                />
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Địa chỉ chi tiết (Số nhà, tên đường...)"
                  style={{ ...inputStyle, gridColumn: "1 / -1" }}
                  required
                />
                <textarea
                  name="note"
                  value={formData.note}
                  onChange={handleInputChange}
                  placeholder="Ghi chú thêm (ví dụ: Giao giờ hành chính)"
                  rows={4}
                  style={{ ...inputStyle, gridColumn: "1 / -1", resize: "vertical" }}
                />
              </div>
              <div style={{ marginTop: 14 }}>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={isSubmitting || cartItems.length === 0}
                  style={{ width: "100%", padding: "15px", fontSize: "16px" }}
                >
                  {isSubmitting ? "Đang xử lý..." : "Xác nhận đặt hàng"}
                </button>
              </div>
              {!user && (
                <p style={{ marginTop: 10, color: "var(--red)", fontSize: 13, textAlign: "center" }}>
                  * Bạn cần <Link href="/login?redirect=/checkout" style={{ textDecoration: "underline" }}>đăng nhập</Link> để hoàn tất đặt hàng.
                </p>
              )}
            </div>

            {/*  Phần tóm tắt đơn hàng đã cập nhật đầy đủ */}
            <div style={{ background: "#fff", padding: 20, borderRadius: 14, boxShadow: "0 4px 20px rgba(0,0,0,.08)", height: "fit-content" }}>
              <h3 style={{ marginBottom: 10 }}>Đơn của bạn</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {cartItems.length === 0 ? (
                  <div style={{ color: "var(--muted)" }}>Chưa có sản phẩm nào.</div>
                ) : (
                  cartItems.map((item) => (
                    <div key={item._id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <img
                        src={item.imageUrl || "https://via.placeholder.com/60"}
                        alt={item.name}
                        style={{ width: 50, height: 50, borderRadius: 10, objectFit: "cover" }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800 }}>{item.name}</div>
                        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                          <div style={{ fontSize: 13, color: "var(--muted)" }}>x{item.quantity}</div>
                          {item.discount > 0 && (
                            <div style={{
                              fontSize: 10,
                              color: "#fff",
                              background: "var(--red)",
                              padding: "1px 4px",
                              borderRadius: 4,
                              fontWeight: 700
                            }}>
                              -{item.discount}%
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                        <div style={{ fontWeight: 900, color: "var(--red)" }}>
                          {(Number(item.price) * (item.quantity || 1)).toLocaleString("vi-VN")} ₫
                        </div>
                        {item.discount > 0 && (
                          <div style={{ fontSize: 11, color: "var(--muted)", textDecoration: "line-through" }}>
                            {(Number(item.originalPrice || item.price) * (item.quantity || 1)).toLocaleString("vi-VN")} ₫
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "12px 0" }} />

              {/*  Giá gốc nếu có giảm giá */}
              {hasDiscount && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "var(--muted)" }}>
                  <span>Giá gốc</span>
                  <span style={{ textDecoration: "line-through" }}>
                    {originalTotal.toLocaleString("vi-VN")} ₫
                  </span>
                </div>
              )}

              {/*  Tiết kiệm nếu có giảm giá */}
              {hasDiscount && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "var(--red)", fontWeight: 700 }}>
                  <span>Tiết kiệm</span>
                  <span>-{(originalTotal - total).toLocaleString("vi-VN")} ₫</span>
                </div>
              )}

              {/* Tạm tính */}
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "var(--muted)" }}>
                <span>Tạm tính</span>
                <span>{total.toLocaleString("vi-VN")} ₫</span>
              </div>

              {/* Phí vận chuyển */}
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, color: "var(--muted)" }}>
                <span>Phí vận chuyển</span>
                {shippingFee === 0 ? (
                  <span style={{ color: "green", fontWeight: 700 }}>Miễn phí</span>
                ) : (
                  <span>+{shippingFee.toLocaleString("vi-VN")} ₫</span>
                )}
              </div>

              {/* Thông báo còn thiếu bao nhiêu để miễn phí ship */}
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

              {/* Tổng cuối = tạm tính + ship */}
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: 18 }}>
                <span>Tổng cộng</span>
                <span style={{ color: "var(--red)" }}>{finalTotal.toLocaleString("vi-VN")} ₫</span>
              </div>
            </div>
          </form>
        </div>
      </section>
    </UserLayout>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 12,
  border: "2px solid var(--border)",
  outline: "none",
  fontFamily: "inherit",
  fontSize: 14
};