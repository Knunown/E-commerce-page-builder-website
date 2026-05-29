import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { fetchJSON } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function AdminPagesList() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const loadPages = async () => {
    try {
      const data = await fetchJSON("/api/pages/admin/all");
      setPages(data);
    } catch (error) {
      console.error("Lỗi tải danh sách trang:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      loadPages();
    }
  }, [user]);

  const handleDelete = (id) => {
    toast((t) => (
      <div style={{ textAlign: "center" }}>
        <p style={{ margin: "0 0 10px 0", fontWeight: 500 }}>Bạn có chắc chắn muốn xóa trang này?</p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await fetchJSON(`/api/pages/${id}`, { method: "DELETE" });
                setPages(prev => prev.filter((p) => p._id !== id));
                toast.success("Đã xóa trang thành công");
              } catch (error) {
                toast.error("Lỗi khi xóa trang: " + error.message);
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

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  // Pagination logic
  const totalPages = Math.ceil(pages.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = pages.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <AdminLayout title="Quản lý trang">
      <div className="navbar" style={{ marginBottom: 30, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 className="page-title" style={{ margin: 0 }}>Danh sách các trang</h2>
        <Link href="/admin/page-builder" className="card-btn active" style={{ textDecoration: "none" }}>
          + Tạo trang mới
        </Link>
      </div>

      <div className="glass-card table-card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Tiêu đề</th>
                <th>Đường dẫn (Slug)</th>
                <th>Trạng thái</th>
                <th>Ngày cập nhật</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                    Chưa có trang nào được tạo.
                  </td>
                </tr>
              ) : (
                currentItems.map((page, idx) => (
                  <tr key={page._id}>
                    <td>{indexOfFirstItem + idx + 1}</td>
                    <td>
                      <div className="table-user">
                        <div className="table-avatar" style={{ 
                          width: 38, height: 38, borderRadius: 10, 
                          background: "linear-gradient(135deg, var(--emerald), var(--gold))",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontWeight: 600, fontSize: 14, color: "white"
                        }}>
                          {page.title.substring(0, 1).toUpperCase()}
                        </div>
                        <strong>{page.title}</strong>
                      </div>
                    </td>
                    <td><code>/{page.slug}</code></td>
                    <td>
                      <span className={`stat-change ${page.published ? "positive" : "warning"}`} style={{ 
                        background: page.published ? "rgba(34, 197, 94, 0.15)" : "rgba(234, 179, 8, 0.15)",
                        color: page.published ? "var(--success)" : "var(--warning)"
                      }}>
                        {page.published ? "Đã xuất bản" : "Bản nháp"}
                      </span>
                    </td>
                    <td>{new Date(page.updatedAt).toLocaleDateString("vi-VN")}</td>
                    <td>
                      <div style={{ display: "flex", gap: 15 }}>
                        <Link href={`/admin/page-builder?edit=${page.slug}`} className="card-btn" style={{ textDecoration: "none" }}>
                          Sửa
                        </Link>
                        <button onClick={() => handleDelete(page._id)} className="card-btn" style={{ color: "var(--danger)" }}>
                          Xóa
                        </button>
                        <Link href={`/pages/${page.slug}`} target="_blank" className="card-btn" style={{ textDecoration: "none" }}>
                          {page.published ? "Xem" : "Xem trước"}
                        </Link>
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
            Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, pages.length)} trong tổng số {pages.length} trang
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
