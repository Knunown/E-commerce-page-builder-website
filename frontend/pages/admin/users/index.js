import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function AdminUsersList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const { user: currentUser, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && (!currentUser || currentUser.role !== "admin")) {
      router.push("/login");
    }
  }, [currentUser, authLoading, router]);

  const loadUsers = async () => {
    try {
      const data = await fetchJSON("/api/users");
      setUsers(data);
    } catch (error) {
      console.error("Lỗi tải danh sách người dùng:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.role === "admin") {
      loadUsers();
    }
  }, [currentUser]);

  const handleDelete = (id) => {
    if (id === currentUser._id) {
      toast.error("Bạn không thể tự xóa tài khoản của chính mình!");
      return;
    }

    toast((t) => (
      <div style={{ textAlign: "center" }}>
        <p style={{ margin: "0 0 10px 0", fontWeight: 500 }}>Bạn có chắc chắn muốn xóa người dùng này?</p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await fetchJSON(`/api/users/${id}`, { method: "DELETE" });
                setUsers(prev => prev.filter((u) => u._id !== id));
                toast.success("Đã xóa người dùng thành công");
              } catch (error) {
                toast.error("Lỗi khi xóa người dùng: " + error.message);
              }
            }}
            style={{
              background: "#ef4444",
              color: "white",
              border: "none",
              padding: "6px 12px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600
            }}
          >
            Xác nhận
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            style={{
              background: "#f3f4f6",
              color: "#374151",
              border: "none",
              padding: "6px 12px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600
            }}
          >
            Hủy
          </button>
        </div>
      </div>
    ), {
      duration: 5000,
      position: "top-center",
      style: {
        minWidth: "300px",
        padding: "16px",
        background: "#fff",
        color: "#1f2937",
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        borderRadius: "12px"
      }
    });
  };

  const toggleVerified = async (id, currentStatus) => {
    try {
      const updatedUser = await fetchJSON(`/api/users/${id}`, {
        method: "PUT",
        body: JSON.stringify({ emailVerified: !currentStatus }),
      });
      setUsers(users.map((u) => (u._id === id ? updatedUser : u)));
      toast.success("Đã thay đổi trạng thái xác minh");
    } catch (error) {
      toast.error("Lỗi khi thay đổi trạng thái xác minh: " + error.message);
    }
  };

  // Reset page when filtering
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter]);

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!currentUser || currentUser.role !== "admin") return null;

  const filteredUsers = users.filter((u) => {
    const matchesQuery = 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesQuery && matchesRole;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <AdminLayout title="Quản lý người dùng">
      <div className="navbar" style={{ marginBottom: 30, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 className="page-title" style={{ margin: 0 }}>Danh sách người dùng</h2>
        <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
          <div className="search-box">
            <input
              type="text"
              placeholder="Tìm theo tên hoặc email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input "
              style={{
                width: "250px",
                padding: "10px 15px"
              }}
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="admin-form-input"
            style={{
              padding: "10px 15px"
            }}
          >
            <option value="all">Tất cả vai trò</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
          <Link href="/admin/users/new" className="card-btn active" style={{ textDecoration: "none", whiteSpace: "nowrap" }}>
            + Thêm mới
          </Link>
        </div>
      </div>

      <div className="glass-card table-card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Xác minh</th>
                <th>Ngày tạo</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                    Không tìm thấy người dùng nào.
                  </td>
                </tr>
              ) : (
                currentItems.map((u, idx) => (
                  <tr key={u._id}>
                    <td>{indexOfFirstItem + idx + 1}</td>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`stat-change ${u.role === "admin" ? "positive" : "warning"}`} style={{ 
                        background: u.role === "admin" ? "rgba(34, 197, 94, 0.15)" : "rgba(234, 179, 8, 0.15)",
                        color: u.role === "admin" ? "var(--success)" : "var(--warning)"
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <div 
                        onClick={() => toggleVerified(u._id, u.emailVerified)}
                        style={{ 
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600",
                          transition: "all 0.3s ease",
                          background: u.emailVerified ? "rgba(34, 197, 94, 0.1)" : "rgba(239, 68, 68, 0.1)",
                          color: u.emailVerified ? "#22c55e" : "#ef4444",
                          border: `1px solid ${u.emailVerified ? "rgba(34, 197, 94, 0.2)" : "rgba(239, 68, 68, 0.2)"}`
                        }}
                      >
                        <span style={{ 
                          width: "8px", 
                          height: "8px", 
                          borderRadius: "50%", 
                          background: u.emailVerified ? "#22c55e" : "#ef4444" 
                        }}></span>
                        {u.emailVerified ? "Đã xác minh" : "Chưa xác minh"}
                      </div>
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString("vi-VN")}</td>
                    <td>
                      <div className="table-actions">
                        <Link href={`/admin/users/edit/${u._id}`} className="edit card-btn">
                          Sửa
                        </Link>
                        <button onClick={() => handleDelete(u._id)} className="delete card-btn" style={{marginLeft: 10}}>
                          Xóa
                        </button>
                      </div>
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
            Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, filteredUsers.length)} trong tổng số {filteredUsers.length} người dùng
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
