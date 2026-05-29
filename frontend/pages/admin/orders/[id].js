import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function OrderDetails() {
  const router = useRouter();
  const { id } = router.query;
  const { user, loading: authLoading } = useAuth();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  const [cancellationResponseText, setCancellationResponseText] = useState("");

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const loadOrder = async () => {
    try {
      const data = await fetchJSON(`/api/orders/${id}`);
      setOrder(data);
      setStatus(data.status);
    } catch (error) {
      toast.error("Lỗi tải thông tin đơn hàng");
      router.push("/admin/orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id && user && user.role === "admin") {
      loadOrder();
    }
  }, [id, user]);

  const handleStatusUpdate = async () => {
    // Không cho cập nhật nếu đã giao hàng
    if (order.status === "delivered") {
      toast.error("Đơn hàng đã giao không thể thay đổi trạng thái.");
      return;
    }

    if (status === "cancelled") {
      toast((t) => (
        <div style={{ textAlign: "center" }}>
          <p style={{ margin: "0 0 15px 0", fontWeight: 700, fontSize: "16px" }}>Lý do hủy đơn hàng</p>
          <div style={{ position: "relative", marginBottom: "15px" }}>
            <textarea
              id="cancel-reason-input"
              placeholder="Nhập lý do hủy (tối đa 70 ký tự)..."
              maxLength={70}
              style={{
                width: "100%",
                height: "100px",
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid #dcdcdc",
                fontSize: "14px",
                fontFamily: "inherit",
                color: "#333",
                resize: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
                outline: "none",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#0070f3";
                e.target.style.boxShadow = "0 0 0 3px rgba(0, 112, 243, 0.15)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#dcdcdc";
                e.target.style.boxShadow = "none";
              }}
              onChange={(e) => {
                const counter = document.getElementById("cancel-reason-counter");
                if (counter) counter.innerText = `${e.target.value.length}/70`;
              }}
            />
            <div 
              id="cancel-reason-counter"
              style={{ 
                position: "absolute", 
                bottom: "5px", 
                right: "10px", 
                fontSize: "11px", 
                color: "#999" 
              }}
            >
              0/70
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
            <button
              onClick={async () => {
                const reason = document.getElementById("cancel-reason-input").value;
                if (!reason.trim()) {
                  toast.error("Vui lòng nhập lý do hủy", { id: "reason-error" });
                  return;
                }
                toast.dismiss(t.id);
                try {
                  await fetchJSON(`/api/orders/${id}/status`, {
                    method: "PUT",
                    body: JSON.stringify({ status, reason })
                  });
                  toast.success("Đơn hàng đã được hủy thành công");
                  loadOrder();
                } catch (error) {
                  toast.error("Lỗi: " + error.message);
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
              Xác nhận hủy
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
              Đóng
            </button>
          </div>
        </div>
      ), {
        duration: Infinity,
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
      return;
    }

    try {
      await fetchJSON(`/api/orders/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status })
      });
      toast.success("Cập nhật trạng thái thành công");
      loadOrder();
    } catch (error) {
      toast.error("Lỗi: " + error.message);
    }
  };

  const handleCancellationResponse = async (approve) => {
    if (!cancellationResponseText && !approve) {
      toast.error("Vui lòng nhập lý do từ chối");
      return;
    }

    try {
      await fetchJSON(`/api/orders/${id}/cancellation-response`, {
        method: "PUT",
        body: JSON.stringify({ approve, response: cancellationResponseText || "" })
      });
      toast.success(approve ? "Đã chấp nhận hủy đơn" : "Đã từ chối hủy đơn");
      setShowCancellationModal(false);
      setCancellationResponseText("");
      loadOrder();
    } catch (error) {
      toast.error("Lỗi: " + error.message);
    }
  };

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  return (
    <AdminLayout title="Chi tiết đơn hàng">
      <div className="navbar" style={{ marginBottom: 30, display: "flex", justifyContent: "space-between" }}>
        <h2 className="page-title">Đơn hàng #{order.orderCode || order._id.substring(0, 8)}</h2>
        <button onClick={() => router.push("/admin/orders")} className="card-btn">Quay lại</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 30 }}>
        <div className="glass-card" style={{ padding: 30 }}>
          <h3>Thông tin khách hàng</h3>
          <p><strong>Họ tên:</strong> {order.user?.name || "N/A"}</p>
          <p><strong>Email:</strong> {order.user?.email || "N/A"}</p>
          <p><strong>Số điện thoại:</strong> {order.phone || "N/A"}</p>
          <p><strong>Địa chỉ:</strong> {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.country}</p>
          {order.note && <p><strong>Ghi chú:</strong> {order.note}</p>}
          <hr style={{ opacity: 0.1, margin: "20px 0" }} />
          <h3>Sản phẩm</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--text-muted)" }}>
                <th style={{ padding: 10 }}>Sản phẩm</th>
                <th style={{ padding: 10 }}>Giá</th>
                <th style={{ padding: 10 }}>Số lượng</th>
                <th style={{ padding: 10 }}>Tổng</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: 10 }}>{item.product?.name || "Sản phẩm không còn tồn tại"}</td>
                  <td style={{ padding: 10 }}>{item.price.toLocaleString("vi-VN")} ₫</td>
                  <td style={{ padding: 10 }}>{item.quantity}</td>
                  <td style={{ padding: 10 }}>{(item.price * item.quantity).toLocaleString("vi-VN")} ₫</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ textAlign: "right", marginTop: 20 }}>
            <h2 style={{ color: "var(--emerald-light)" }}>Tổng cộng: {order.totalAmount.toLocaleString("vi-VN")} ₫</h2>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 30, height: "fit-content" }}>
          <h3>Cập nhật trạng thái</h3>
          {order.status === "cancelled" ? (
            <div style={{ color: "var(--danger)", fontWeight: "700", textAlign: "center", padding: "20px", background: "rgba(239, 68, 68, 0.1)", borderRadius: "10px" }}>
              <p style={{ margin: 0 }}>Đơn hàng này đã bị hủy {order.cancellationStatus === "admin_cancelled" ? "bởi Admin" : ""}.</p>
              {order.cancellationReason && (
                <p style={{ margin: "10px 0 0 0", fontSize: "14px", color: "var(--text-muted)", fontWeight: "normal" }}>
                  Lý do: {order.cancellationReason}
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Hiện thông báo nếu đã giao hàng */}
              {order.status === "delivered" && (
                <div style={{
                  color: "var(--success)",
                  fontWeight: 700,
                  textAlign: "center",
                  padding: "15px 20px",
                  background: "rgba(16, 185, 129, 0.1)",
                  borderRadius: "10px",
                  marginBottom: 16
                }}>
                  Đơn hàng đã hoàn thành, không thể thay đổi trạng thái.
                </div>
              )}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Trạng thái</label>
                <select
                  className="admin-form-input"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  disabled={order.status === "delivered"} // Disable khi đã giao
                >
                  <option value="pending">Chờ xử lý</option>
                  <option value="processing">Đang đóng gói</option>
                  <option value="shipped">Đang giao hàng</option>
                  <option value="delivered">Đã giao hàng</option>
                  <option value="cancelled">Đã hủy</option>
                </select>
              </div>
              <button 
                onClick={handleStatusUpdate} 
                className="card-btn active" 
                style={{ width: "100%" }}
                disabled={order.cancellationStatus === "pending" || order.status === "delivered"} // Disable khi đã giao
              >
                {order.status === "delivered"
                  ? "Đơn hàng đã hoàn thành"
                  : order.cancellationStatus === "pending"
                    ? "Vui lòng phản hồi yêu cầu hủy trước"
                    : "Cập nhật"
                }
              </button>
            </>
          )}

          {order.cancellationStatus !== "none" && (
            <div style={{ marginTop: 30, padding: 20, background: "rgba(255,255,255,0.05)", borderRadius: 10 }}>
              <h3 style={{ marginTop: 0 }}>
                {order.cancellationStatus === "admin_cancelled" ? "Đơn hàng bị Admin hủy" : "Yêu cầu hủy đơn"}
              </h3>
              <p><strong>Lý do:</strong> {order.cancellationReason}</p>
              
              {order.cancellationStatus === "pending" ? (
                <button 
                  onClick={() => setShowCancellationModal(true)}
                  className="card-btn active"
                  style={{ width: "100%", marginTop: 10, background: "var(--warning)", color: "#000" }}
                >
                  Phản hồi yêu cầu hủy
                </button>
              ) : order.cancellationStatus === "admin_cancelled" ? null : (
                <div style={{ marginTop: 10 }}>
                  <strong>Trạng thái:</strong>{" "}
                  <span style={{ 
                    color: order.cancellationStatus === "approved" ? "var(--success)" : "var(--danger)",
                    fontWeight: 700
                  }}>
                    {order.cancellationStatus === "approved" ? "Đã đồng ý hủy" : "Đã từ chối hủy"}
                  </span>
                  {order.cancellationResponse && (
                    <p><strong>Phản hồi:</strong> {order.cancellationResponse}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cancellation Response Modal */}
      {showCancellationModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "var(--bg-dark)", borderRadius: "20px", width: "100%", maxWidth: "500px", padding: "30px", boxShadow: "rgba(0,0,0,0.5) 0px 20px 60px", border: "1px solid var(--glass-border)", position: "relative" }}>
            <button
              onClick={() => setShowCancellationModal(false)}
              style={{ position: "absolute", top: "20px", right: "20px", border: "none", background: "none", fontSize: "24px", cursor: "pointer", color: "#999" }}
            >
              &times;
            </button>
            <h2 style={{ marginBottom: "20px", fontSize: "20px", fontWeight: "800" }}>Phản hồi yêu cầu hủy đơn hàng</h2>
            <p style={{ marginBottom: "15px" }}>
              Mã đơn: <strong style={{ color: "var(--accent-light)" }}>#{order.orderCode || order._id}</strong>
            </p>
            {order.cancellationReason && (
              <p style={{ marginBottom: "15px", color: "var(--text-muted)", overflowWrap: "break-word" }}>
                Lý do yêu cầu: {order.cancellationReason}
              </p>
            )}
            <div style={{ marginBottom: "25px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                <label style={{ fontWeight: "700", fontSize: "15px" }}>Phản hồi của Admin</label>
                <span style={{ fontSize: "12px", color: cancellationResponseText.length >= 70 ? "var(--danger)" : "#999" }}>
                  {cancellationResponseText.length}/70
                </span>
              </div>
              <textarea
                value={cancellationResponseText}
                onChange={(e) => {
                  if (e.target.value.length <= 70) {
                    setCancellationResponseText(e.target.value);
                  }
                }}
                maxLength={70}
                placeholder="Nhập phản hồi của bạn (tối đa 70 ký tự)..."
                style={{
                  width: "100%",
                  height: "100px",
                  padding: "15px",
                  borderRadius: "10px",
                  border: "1.5px solid rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.05)",
                  color: "white",
                  fontFamily: "inherit",
                  fontSize: "14px",
                  resize: "none",
                  outline: "none"
                }}
              />
            </div>
            <div style={{ display: "flex", gap: "15px", justifyContent: "flex-end" }}>
              <button
                onClick={() => handleCancellationResponse(false)}
                style={{
                  padding: "12px 25px",
                  background: "var(--danger)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "50px",
                  fontWeight: "700",
                  fontSize: "15px",
                  cursor: "pointer"
                }}
              >
                Từ chối hủy
              </button>
              <button
                onClick={() => handleCancellationResponse(true)}
                style={{
                  padding: "12px 25px",
                  background: "var(--success)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "50px",
                  fontWeight: "700",
                  fontSize: "15px",
                  cursor: "pointer"
                }}
              >
                Duyệt hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}