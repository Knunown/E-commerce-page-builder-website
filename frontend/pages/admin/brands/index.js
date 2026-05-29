import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function AdminBrandsList() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const loadBrands = async () => {
    try {
      const data = await fetchJSON("/api/brands");
      setBrands(data);
    } catch (error) {
      console.error("Lỗi tải danh sách thương hiệu:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      loadBrands();
    }
  }, [user]);

  const handleDelete = (id) => {
    toast((t) => (
      <div style={{ textAlign: "center" }}>
        <p style={{ margin: "0 0 10px 0", fontWeight: 500 }}>Bạn có chắc chắn muốn xóa thương hiệu này?</p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await fetchJSON(`/api/brands/${id}`, { method: "DELETE" });
                setBrands(prev => prev.filter((b) => b._id !== id));
                toast.success("Đã xóa thương hiệu thành công");
              } catch (error) {
                toast.error("Lỗi khi xóa thương hiệu: " + error.message);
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

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  const filteredBrands = brands.filter((brand) =>
    brand.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredBrands.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredBrands.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <AdminLayout title="Quản lý thương hiệu">
      <div className="navbar" style={{ marginBottom: 30, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
        <h2 className="page-title" style={{ margin: 0 }}>Danh sách thương hiệu</h2>
        <div style={{ display: "flex", gap: "15px" }}>
          <input
            type="text"
            placeholder="Tìm theo tên thương hiệu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
            style={{
              width: "280px",
              padding: "10px 15px"
            }}
          />
          <Link href="/admin/brands/new" className="card-btn active" style={{ textDecoration: "none", whiteSpace: "nowrap" }}>
            + Thêm thương hiệu mới
          </Link>
        </div>
      </div>

      <div className="glass-card table-card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Logo</th>
                <th>Tên thương hiệu</th>
                <th>Slug</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                    {searchQuery ? "Không tìm thấy thương hiệu nào." : "Chưa có thương hiệu nào."}
                  </td>
                </tr>
              ) : (
                currentItems.map((brand, idx) => (
                  <tr key={brand._id}>
                    <td>{indexOfFirstItem + idx + 1}</td>
                    <td>
                      {brand.logoUrl ? 
                        <img src={brand.logoUrl} alt={brand.name} style={{ width: 100, height: 100, borderRadius: 8, objectFit: "contain" }} /> : 
                        <div style={{ width: 40, height: 20, borderRadius: 8, background: "rgba(255,255,255,0.1)" }}></div>
                      }
                    </td>
                    <td><strong>{brand.name}</strong></td>
                    <td><code>{brand.slug}</code></td>
                    <td>
                      <div className="table-actions">
                        <Link href={`/admin/brands/edit/${brand._id}`} className="edit card-btn">
                          Sửa
                        </Link>
                        <button onClick={() => handleDelete(brand._id)} className="delete card-btn" style={{marginLeft: 10}}>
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
            Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, filteredBrands.length)} trong tổng số {filteredBrands.length} thương hiệu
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
