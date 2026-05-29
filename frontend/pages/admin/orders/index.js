import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function AdminOrdersList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const loadOrders = async () => {
    try {
      const data = await fetchJSON("/api/orders");
      setOrders(data);
    } catch (error) {
      console.error("Lỗi tải danh sách đơn hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      loadOrders();
    }
  }, [user]);

  const getStatusColor = (status) => {
    switch (status) {
      case "delivered": return "var(--success)";
      case "shipped": return "var(--emerald)";
      case "processing": return "var(--warning)";
      case "cancelled": return "var(--danger)";
      default: return "var(--text-muted)";
    }
  };

  // Reset page when filtering
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  const filteredOrders = orders.filter((o) => {
    const matchesQuery = 
      (o.orderCode || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      o._id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.user?.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.phone || "").toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesStatus = true;
    if (statusFilter === "all") {
      matchesStatus = true;
    } else if (statusFilter === "cancellation_pending") {
      matchesStatus = o.cancellationStatus === "pending";
    } else {
      matchesStatus = o.status === statusFilter;
    }

    return matchesQuery && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <AdminLayout title="Quản lý đơn hàng">
      <div className="navbar" style={{ marginBottom: 30, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 className="page-title">Danh sách đơn hàng</h2>
        <div style={{ display: "flex", gap: "15px" }}>
          <div className="search-box" style={{ position: "relative" }}>
            <input
              className="search-input"
              type="search"
              placeholder="Tìm theo mã đơn, email, sđt..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "280px",
                padding: "10px 15px",
                borderRadius: "10px",
                border: "1px solid var(--glass-border)",
                background: "rgba(255,255,255,0.05)",
                color: "white",
                outline: "none"
              }}
            />
          </div>
          <select
            className="admin-form-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "10px 15px"
            }}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ xử lý</option>
            <option value="processing">Đang đóng gói</option>
            <option value="shipped">Đang giao hàng</option>
            <option value="delivered">Đã giao hàng</option>
            <option value="cancelled">Đã hủy</option>
            <option value="cancellation_pending">Yêu cầu hủy</option>
          </select>
        </div>
      </div>

      <div className="glass-card table-card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã đơn hàng</th>
                <th>Khách hàng</th>
                <th>Liên hệ</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Yêu cầu hủy</th>
                <th>Ngày đặt</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                    Không tìm thấy đơn hàng nào.
                  </td>
                </tr>
              ) : (
                currentItems.map((o, idx) => (
                  <tr key={o._id}>
                    <td>{indexOfFirstItem + idx + 1}</td>
                    <td><code style={{ color: "var(--accent-light)", fontWeight: 700 }}>{o.orderCode || o._id.substring(0, 8)}</code></td>
                    <td>{o.user?.name || "Khách vãng lai"}</td>
                    <td>
                      <div style={{ fontSize: "13px" }}>{o.user?.email}</div>
                      <div style={{ fontSize: "13px", color: "var(--muted)" }}>{o.phone}</div>
                    </td>
                    <td style={{ fontWeight: 700, color: "var(--emerald-light)" }}>
                      {o.totalAmount.toLocaleString("vi-VN")} ₫
                    </td>
                    <td>
                      <span className="stat-change" style={{ 
                        background: `${getStatusColor(o.status)}20`,
                        color: getStatusColor(o.status)
                      }}>
                        {o.status === "pending" ? "Chờ xử lý" : 
                         o.status === "processing" ? "Đang xử lý" :
                         o.status === "shipped" ? "Đang giao" :
                         o.status === "delivered" ? "Đã giao" : "Đã hủy"}
                      </span>
                    </td>
                    <td>
                      {o.cancellationStatus === "pending" ? (
                        <div style={{ color: "var(--warning)", fontWeight: "700" }}>
                          Yêu cầu hủy
                          {o.cancellationReason && (
                            <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)" }}>
                              Lý do: {o.cancellationReason}
                            </span>
                          )}
                        </div>
                      ) : o.cancellationStatus === "approved" ? (
                        <span style={{ color: "var(--success)", fontWeight: "700" }}>Đã đồng ý hủy</span>
                      ) : o.cancellationStatus === "rejected" ? (
                        <span style={{ color: "var(--danger)", fontWeight: "700" }}>Đã từ chối hủy</span>
                      ) : o.cancellationStatus === "admin_cancelled" ? (
                        <span style={{ color: "var(--danger)", fontWeight: "700" }}>Admin đã hủy</span>
                      ) : (
                        <span style={{ color: "var(--text-muted)" }}>Không</span>
                      )}
                    </td>
                    <td>{new Date(o.createdAt).toLocaleDateString("vi-VN")}</td>
                    <td>
                      <Link href={`/admin/orders/${o._id}`} className="card-btn">
                        Chi tiết
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination UI */}
      {totalPages > 1 && (
        <div className="pagination">
          <div className="pagination-info">
            Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, filteredOrders.length)} trong tổng số {filteredOrders.length} đơn hàng
          </div>
          <button 
            className="pagination-btn" 
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            &laquo;
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button 
              key={i + 1} 
              className={`pagination-btn ${currentPage === i + 1 ? "active" : ""}`}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button 
            className="pagination-btn" 
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            &raquo;
          </button>
        </div>
      )}
    </AdminLayout>
  );
}
