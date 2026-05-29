import React, { useEffect, useState } from "react";
import UserLayout from "../components/UserLayout";
import { fetchJSON } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "react-hot-toast";

export default function MyOrders() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [reviewProduct, setReviewProduct] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  const [cancellationRequest, setCancellationRequest] = useState({ orderId: null, reason: "" });
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    } else if (user) {
      loadOrders();
    }
  }, [user, authLoading]);

  const loadOrders = async () => {
    try {
      const data = await fetchJSON("/api/orders/my-orders");
      setOrders(data);
    } catch (error) {
      console.error("Lỗi tải đơn hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === "all") return true;
    return order.status === activeTab;
  });

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewProduct) return;

    setSubmitting(true);
    try {
      await fetchJSON(`/api/products/${reviewProduct._id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, comment, orderId: reviewProduct.orderId }),
      });
      toast.success("Cảm ơn bạn đã đánh giá!");
      setReviewProduct(null);
      setComment("");
      setRating(5);
      loadOrders();
    } catch (error) {
      toast.error(error.message || "Lỗi khi gửi đánh giá");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOrder = (orderId) => {
    toast((t) => (
      <div style={{ textAlign: "center" }}>
        <p style={{ margin: "0 0 15px 0", fontWeight: 700, fontSize: "16px" }}>Xác nhận hủy đơn hàng</p>
        <p style={{ margin: "0 0 20px 0", fontSize: "14px", color: "#666" }}>Bạn có chắc chắn muốn hủy đơn hàng này không?</p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await fetchJSON(`/api/orders/${orderId}/cancel`, { method: "PUT" });
                toast.success("Đơn hàng đã được hủy thành công.");
                loadOrders();
              } catch (error) {
                toast.error(error.message || "Lỗi khi hủy đơn hàng.");
              }
            }}
            style={{
              background: "#ef4444",
              color: "white",
              border: "none",
              padding: "8px 20px",
              borderRadius: "50px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: 700
            }}
          >
            Hủy đơn
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            style={{
              background: "#f3f4f6",
              color: "#374151",
              border: "none",
              padding: "8px 20px",
              borderRadius: "50px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: 700
            }}
          >
            Quay lại
          </button>
        </div>
      </div>
    ), {
      duration: 5000,
      position: "top-center",
      style: {
        minWidth: "350px",
        padding: "20px",
        background: "#fff",
        color: "#1f2937",
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
        borderRadius: "15px",
        border: "1px solid #eee"
      }
    });
  };

  const handleRequestCancellation = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetchJSON(`/api/orders/${cancellationRequest.orderId}/request-cancellation`, {
        method: "PUT",
        body: JSON.stringify({ reason: cancellationRequest.reason }),
      });
      toast.success("Yêu cầu hủy đơn hàng đã được gửi.");
      setShowCancellationModal(false);
      setCancellationRequest({ orderId: null, reason: "" });
      loadOrders();
    } catch (error) {
      toast.error(error.message || "Lỗi khi gửi yêu cầu hủy đơn hàng.");
    } finally {
      setSubmitting(false);
    }
  };

  const countWords = (str) => {
    return str.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  const handleReasonChange = (e) => {
    const text = e.target.value;
    if (text.length <= 100) {
      setCancellationRequest({ ...cancellationRequest, reason: text });
    }
  };

  const getStatusLabel = (status) => {
    const statuses = {
      pending: { label: "Chờ xử lý", color: "#f59e0b" },
      processing: { label: "Đang đóng gói", color: "#3b82f6" },
      shipped: { label: "Đang giao", color: "#8b5cf6" },
      delivered: { label: "Đã giao", color: "#10b981" },
      cancelled: { label: "Đã hủy", color: "#ef4444" },
    };
    return statuses[status] || { label: status, color: "#6b7280" };
  };

  if (authLoading || loading) {
    return (
      <UserLayout title="Đơn hàng của tôi">
        <div className="container" style={{ padding: "100px 0", textAlign: "center" }}>
          <div className="loader">Đang tải...</div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout title="Đơn hàng của tôi">
      <div className="container" style={{ padding: "40px 20px" }}>
        <h1 style={{ marginBottom: "30px", fontSize: "28px", fontWeight: "800" }}>Đơn hàng của tôi</h1>

        <div className="order-tabs" style={{ display: "flex", gap: "20px", marginBottom: "30px", borderBottom: "1px solid #eee", overflowX: "auto", paddingBottom: "10px" }}>
          {[
            { id: "all", label: "Tất cả" },
            { id: "pending", label: "Chờ xử lý" },
            { id: "processing", label: "Đang xử lý" },
            { id: "shipped", label: "Đang giao" },
            { id: "delivered", label: "Đã giao" },
            { id: "cancelled", label: "Đã hủy" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "10px 20px",
                border: "none",
                background: "none",
                fontSize: "15px",
                fontWeight: activeTab === tab.id ? "700" : "500",
                color: activeTab === tab.id ? "#e8192c" : "#666",
                borderBottom: activeTab === tab.id ? "3px solid #e8192c" : "3px solid transparent",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.2s"
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", background: "#fff", borderRadius: "15px" }}>
            <div style={{ fontSize: "50px", marginBottom: "20px" }}>📦</div>
            <p style={{ color: "#666" }}>Bạn chưa có đơn hàng nào trong mục này.</p>
            <Link href="/" style={{ display: "inline-block", marginTop: "20px", padding: "10px 25px", background: "#e8192c", color: "#fff", borderRadius: "50px", fontWeight: "700" }}>
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {filteredOrders.map((order) => (
              <div key={order._id} className="order-card" style={{ background: "#fff", borderRadius: "15px", padding: "20px", marginBottom: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", paddingBottom: "15px", borderBottom: "1px solid #f5f5f5" }}>
                  <div>
                    <span style={{ fontWeight: "700", fontSize: "16px" }}>Mã đơn: #{order.orderCode || order._id.slice(-8).toUpperCase()}</span>
                    <span style={{ marginLeft: "15px", color: "#999", fontSize: "14px" }}>{new Date(order.createdAt).toLocaleDateString("vi-VN")}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {order.cancellationRequested && (
                      <span style={{ 
                        padding: "5px 12px", 
                        borderRadius: "5px", 
                        fontSize: "13px", 
                        fontWeight: "700", 
                        background: "#f59e0b15", 
                        color: "#f59e0b" 
                      }}>
                        YÊU CẦU HỦY
                      </span>
                    )}
                    <div style={{ 
                      padding: "5px 12px", 
                      borderRadius: "5px", 
                      fontSize: "13px", 
                      fontWeight: "700", 
                      background: getStatusLabel(order.status).color + "15", 
                      color: getStatusLabel(order.status).color 
                    }}>
                      {getStatusLabel(order.status).label.toUpperCase()}
                    </div>
                  </div>
                </div>

                <div className="order-items">
                  {order.items.map((item, idx) => {
                    const isReviewed = order.reviewedItems?.some(
                      (rid) => rid.toString() === item.product?._id.toString()
                    );
                    return (
                    <div key={idx} style={{ display: "flex", gap: "15px", marginBottom: idx === order.items.length - 1 ? 0 : "15px" }}>
                      <Link href={`/products/${item.product?.slug}`}>
                        <div style={{ width: "80px", height: "80px", background: "#f8f8f8", borderRadius: "10px", overflow: "hidden" }}>
                          <img src={item.product?.imageUrl || "/no-image.png"} alt={item.product?.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        </div>
                      </Link>
                      <div style={{ flex: 1 }}>
                        <Link href={`/products/${item.product?.slug}`}>
                          <h4 style={{ fontSize: "15px", marginBottom: "5px", color: "inherit", textDecoration: "none" }}>{item.product?.name}</h4>
                        </Link>
                        <div style={{ color: "#999", fontSize: "14px" }}>x{item.quantity}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "5px" }}>
                          <div style={{ fontWeight: "700", color: "#e8192c" }}>{item.price.toLocaleString()}đ</div>
                          {item.discount > 0 && (
                            <div style={{ fontSize: "12px", color: "#999", textDecoration: "line-through" }}>
                              {(item.originalPrice || item.price).toLocaleString()}đ
                            </div>
                          )}
                          {item.discount > 0 && (
                            <div style={{ 
                              fontSize: "11px", 
                              color: "#fff", 
                              background: "#e8192c", 
                              padding: "2px 6px", 
                              borderRadius: "4px",
                              fontWeight: "700"
                            }}>
                              -{item.discount}%
                            </div>
                          )}
                        </div>
                      </div>
                      {order.status === "delivered" && (
                        <div style={{ display: "flex", alignItems: "center" }}>
                          {isReviewed ? (
                            <span style={{ padding: "8px 15px", background: "#10b98115", color: "#10b981", borderRadius: "5px", fontWeight: "700", fontSize: "13px" }}>
                              ✓ Đã đánh giá
                            </span>
                          ) : (
                            <button
                              onClick={() => setReviewProduct({ ...item.product, orderId: order._id })}
                              style={{
                                padding: "8px 15px",
                                border: "1px solid #e8192c",
                                borderRadius: "5px",
                                background: "none",
                                color: "#e8192c",
                                fontWeight: "700",
                                cursor: "pointer",
                                fontSize: "13px"
                              }}
                            >
                              Đánh giá
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    );
                  })}
                </div>

                <div style={{ marginTop: "20px", paddingTop: "15px", borderTop: "1px solid #f5f5f5", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                  <div style={{ display: "flex", gap: "10px" }}>
                    {order.status === "pending" && (
                      <button
                        onClick={() => handleCancelOrder(order._id)}
                        style={{
                          padding: "8px 15px",
                          border: "1px solid #ef4444",
                          borderRadius: "5px",
                          background: "none",
                          color: "#ef4444",
                          fontWeight: "700",
                          fontSize: "13px",
                          cursor: "pointer"
                        }}
                      >
                        Hủy đơn hàng
                      </button>
                    )}
                    {order.status === "processing" && order.cancellationStatus === "none" && (
                      <button
                        onClick={() => {
                          setCancellationRequest({ orderId: order._id, reason: "" });
                          setShowCancellationModal(true);
                        }}
                        style={{
                          padding: "8px 15px",
                          border: "1px solid #f59e0b",
                          borderRadius: "5px",
                          background: "none",
                          color: "#f59e0b",
                          fontWeight: "700",
                          fontSize: "13px",
                          cursor: "pointer"
                        }}
                      >
                        Yêu cầu hủy đơn
                      </button>
                    )}
                    {order.cancellationStatus === "pending" && (
                      <span style={{ 
                        padding: "8px 15px", 
                        background: "#f59e0b15", 
                        color: "#f59e0b", 
                        borderRadius: "5px", 
                        fontWeight: "700", 
                        fontSize: "13px" 
                      }}>
                        Đang chờ phản hồi hủy đơn...
                      </span>
                    )}
                    {order.cancellationStatus === "rejected" && (
                      <span style={{ 
                        padding: "8px 15px", 
                        background: "#ef444415", 
                        color: "#ef4444", 
                        borderRadius: "5px", 
                        fontWeight: "700", 
                        fontSize: "13px" 
                      }}>
                        Yêu cầu hủy bị từ chối
                      </span>
                    )}
                    {order.cancellationStatus === "approved" && (
                      <span style={{ 
                        padding: "8px 15px", 
                        background: "#ef444415", 
                        color: "#ef4444", 
                        borderRadius: "5px", 
                        fontWeight: "700", 
                        fontSize: "13px" 
                      }}>
                        Admin đã hủy theo yêu cầu khách hàng
                      </span>
                    )}
                    {order.cancellationStatus === "admin_cancelled" && (
                      <span style={{ 
                        padding: "8px 15px", 
                        background: "#ef444415", 
                        color: "#ef4444", 
                        borderRadius: "5px", 
                        fontWeight: "700", 
                        fontSize: "13px" 
                      }}>
                        Đơn hàng bị hủy bởi Admin
                      </span>
                    )}
                    {order.cancellationResponse && (
                      <span style={{ 
                        display: "block",
                        marginTop: "10px",
                        fontSize: "13px",
                        color: "#666",
                        fontStyle: "italic"
                      }}>
                        {order.cancellationStatus === "admin_cancelled" ? "Lý do từ Admin: " : "Phản hồi từ Admin: "}
                        {order.cancellationResponse}
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ color: "#666" }}>Tổng tiền:</span>
                    <span style={{ fontSize: "20px", fontWeight: "800", color: "#e8192c" }}>{order.totalAmount.toLocaleString()}đ</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewProduct && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "20px", width: "100%", maxWidth: "500px", padding: "30px", position: "relative" }}>
            <button 
              onClick={() => setReviewProduct(null)}
              style={{ position: "absolute", top: "20px", right: "20px", border: "none", background: "none", fontSize: "24px", cursor: "pointer", color: "#999" }}
            >
              &times;
            </button>
            <h2 style={{ marginBottom: "20px", fontSize: "20px", fontWeight: "800" }}>Đánh giá sản phẩm</h2>
            
            <div style={{ display: "flex", gap: "15px", marginBottom: "25px", background: "#f9f9f9", padding: "15px", borderRadius: "10px" }}>
              <img src={reviewProduct.imageUrl} style={{ width: "60px", height: "60px", borderRadius: "8px", objectFit: "cover" }} />
              <div>
                <h4 style={{ fontSize: "14px", marginBottom: "5px" }}>{reviewProduct.name}</h4>
                <div style={{ color: "#e8192c", fontWeight: "700", fontSize: "14px" }}>{reviewProduct.price?.toLocaleString()}đ</div>
              </div>
            </div>

            <form onSubmit={handleReviewSubmit}>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "10px", fontWeight: "700", fontSize: "15px" }}>Đánh giá của bạn</label>
                <div style={{ display: "flex", gap: "10px" }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      style={{ 
                        fontSize: "30px", 
                        background: "none", 
                        border: "none", 
                        cursor: "pointer", 
                        color: star <= rating ? "#ffd600" : "#ddd",
                        padding: 0
                      }}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: "25px" }}>
                <label style={{ display: "block", marginBottom: "10px", fontWeight: "700", fontSize: "15px" }}>Nhận xét</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Chia sẻ cảm nhận của bạn về sản phẩm này nhé..."
                  required
                  style={{ 
                    width: "100%", 
                    height: "120px", 
                    padding: "15px", 
                    borderRadius: "10px", 
                    border: "1.5px solid #eee", 
                    fontFamily: "inherit", 
                    fontSize: "14px",
                    resize: "none",
                    outline: "none"
                  }}
                />
              </div>

              <button 
                type="submit" 
                disabled={submitting}
                style={{ 
                  width: "100%", 
                  padding: "15px", 
                  background: "#e8192c", 
                  color: "#fff", 
                  border: "none", 
                  borderRadius: "50px", 
                  fontWeight: "700", 
                  fontSize: "16px",
                  cursor: submitting ? "not-allowed" : "pointer",
                  opacity: submitting ? 0.7 : 1
                }}
              >
                {submitting ? "Đang gửi..." : "Gửi đánh giá"}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Cancellation Request Modal */}
      {showCancellationModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "20px", width: "100%", maxWidth: "500px", padding: "30px", position: "relative" }}>
            <button
              onClick={() => setShowCancellationModal(false)}
              style={{ position: "absolute", top: "20px", right: "20px", border: "none", background: "none", fontSize: "24px", cursor: "pointer", color: "#999" }}
            >
              &times;
            </button>
            <h2 style={{ marginBottom: "20px", fontSize: "20px", fontWeight: "800" }}>Yêu cầu hủy đơn hàng</h2>
            <form onSubmit={handleRequestCancellation}>
              <div style={{ marginBottom: "25px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <label style={{ fontWeight: "700", fontSize: "15px" }}>Lý do hủy</label>
                  <span style={{ fontSize: "12px", color: cancellationRequest.reason.length >= 100 ? "#e8192c" : "#999" }}>
                    {cancellationRequest.reason.length}/100 ký tự
                  </span>
                </div>
                <textarea
                  value={cancellationRequest.reason}
                  onChange={handleReasonChange}
                  maxLength={100}
                  placeholder="Vui lòng cho chúng tôi biết lý do bạn muốn hủy đơn hàng (tối đa 100 ký tự)..."
                  required
                  style={{
                    width: "100%",
                    height: "120px",
                    padding: "15px",
                    borderRadius: "10px",
                    border: "1.5px solid #eee",
                    fontFamily: "inherit",
                    fontSize: "14px",
                    resize: "none",
                    outline: "none"
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "15px",
                  background: "#f59e0b",
                  color: "#fff",
                  border: "none",
                  borderRadius: "50px",
                  fontWeight: "700",
                  fontSize: "16px",
                  cursor: submitting ? "not-allowed" : "pointer",
                  opacity: submitting ? 0.7 : 1
                }}
              >
                {submitting ? "Đang gửi..." : "Gửi yêu cầu hủy"}
              </button>
            </form>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
