import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function AdminCategoriesList() {
  const [categories, setCategories] = useState([]);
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

  const loadCategories = async () => {
    try {
      const data = await fetchJSON("/api/categories");
      setCategories(data);
    } catch (error) {
      console.error("Lỗi tải danh sách danh mục:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      loadCategories();
    }
  }, [user]);

  const handleDelete = (id) => {
    toast((t) => (
      <div style={{ textAlign: "center" }}>
        <p style={{ margin: "0 0 10px 0", fontWeight: 500 }}>Bạn có chắc chắn muốn xóa danh mục này?</p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await fetchJSON(`/api/categories/${id}`, { method: "DELETE" });
                setCategories(prev => prev.filter((c) => c._id !== id));
                toast.success("Đã xóa danh mục thành công");
              } catch (error) {
                toast.error("Lỗi khi xóa danh mục: " + error.message);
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
  const totalPages = Math.ceil(categories.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = categories.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <AdminLayout title="Quản lý danh mục">
      <div className="navbar" style={{ marginBottom: 30, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 className="page-title" style={{ margin: 0 }}>Danh sách danh mục</h2>
        <Link href="/admin/categories/new" className="card-btn active" style={{ textDecoration: "none" }}>
          + Thêm danh mục mới
        </Link>
      </div>

      <div className="glass-card table-card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Tên danh mục</th>
                <th>Slug</th>
                <th>Mô tả</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                    Chưa có danh mục nào.
                  </td>
                </tr>
              ) : (
                currentItems.map((cat, idx) => (
                  <tr key={cat._id}>
                    <td>{indexOfFirstItem + idx + 1}</td>
                    <td><strong>{cat.name}</strong></td>
                    <td><code>{cat.slug}</code></td>
                    <td>{cat.description || "Không có mô tả"}</td>
                    <td>
                      <div className="table-actions">
                        <Link href={`/admin/categories/edit/${cat._id}`} className="edit card-btn">
                          Sửa
                        </Link>
                        <button onClick={() => handleDelete(cat._id)} className="delete card-btn" style={{marginLeft: 10}}>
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
            Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, categories.length)} trong tổng số {categories.length} danh mục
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
