import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function AdminProductsList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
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

  const loadProducts = async () => {
    try {
      const data = await fetchJSON("/api/products?limit=1000");
      setProducts(data.products || []);
    } catch (error) {
      console.error("Lỗi tải danh sách sản phẩm:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await fetchJSON("/api/categories");
      setCategories(data);
    } catch (error) {
      console.error("Lỗi tải danh mục:", error);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      loadProducts();
      loadCategories();
    }
  }, [user]);

  const handleDelete = (id) => {
    toast((t) => (
      <div style={{ textAlign: "center" }}>
        <p style={{ margin: "0 0 10px 0", fontWeight: 500 }}>Bạn có chắc chắn muốn xóa sản phẩm này?</p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await fetchJSON(`/api/products/${id}`, { method: "DELETE" });
                setProducts(prev => prev.filter((p) => p._id !== id));
                toast.success("Đã xóa sản phẩm thành công");
              } catch (error) {
                toast.error("Lỗi khi xóa sản phẩm: " + error.message);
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

  // Reset page when filtering
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, statusFilter]);

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  const filteredProducts = products.filter((prod) => {
    const matchesQuery =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prod.brand?.name || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || prod.category?._id === categoryFilter || prod.category === categoryFilter;
    
    let matchesStatus = true;
    if (statusFilter === "sale") {
      matchesStatus = prod.discount > 0;
    } else if (statusFilter === "inStock") {
      matchesStatus = prod.countInStock > 0;
    } else if (statusFilter === "outOfStock") {
      matchesStatus = prod.countInStock <= 0;
    }

    return matchesQuery && matchesCategory && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <AdminLayout title="Quản lý sản phẩm">
      <div className="navbar" style={{ marginBottom: 30, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
        <h2 className="page-title" style={{ margin: 0 }}>Danh sách sản phẩm</h2>
        <div style={{ display: "flex", gap: "15px"}}>
          <input
            type="text"
            placeholder="Tìm theo tên sản phẩm hoặc thương hiệu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
            style={{
              width: "280px",
              padding: "10px 15px"
            }}
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-form-input"
            style={{
              padding: "10px 15px"
            }}
          >
            <option value="all">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-form-input"
            style={{
              padding: "10px 15px"
            }}
          >
            <option value="all">Tất cả loại hàng</option>
            <option value="sale">Hàng giảm giá</option>
            <option value="inStock">Hàng còn</option>
            <option value="outOfStock">Hàng hết</option>
          </select>
          <Link href="/admin/products/new" className="card-btn active" style={{ textDecoration: "none", whiteSpace: "nowrap" }}>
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
                <th>Ảnh</th>
                <th>Tên sản phẩm</th>
                <th>Danh mục</th>
                <th>Thương hiệu</th>
                <th>Giá</th>
                <th>Giảm giá</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                    Không tìm thấy sản phẩm nào.
                  </td>
                </tr>
              ) : (
                currentItems.map((prod, idx) => (
                  <tr key={prod._id}>
                    <td>{indexOfFirstItem + idx + 1}</td>
                    <td>
                      <img src={prod.imageUrl} alt={prod.name} style={{ width: 100, height: 100, borderRadius: 8, objectFit: "cover" }} />
                    </td>
                    <td style={{ maxWidth: "250px" }}>
                      <div style={{ 
                        fontWeight: 700, 
                        overflow: "hidden", 
                        textOverflow: "ellipsis", 
                        whiteSpace: "nowrap" 
                      }} title={prod.name}>
                        {prod.name}
                      </div>
                    </td>
                    <td>{prod.category?.name || "General"}</td>
                    <td>{prod.brand?.name || "General"}</td>
                    <td style={{ fontWeight: 700, color: "var(--emerald-light)" }}>
                      {Number(prod.price).toLocaleString("vi-VN")} ₫
                    </td>
                    <td>
                      {prod.discount > 0 ? (
                        <span style={{ color: "var(--red)", fontWeight: 700 }}>-{prod.discount}%</span>
                      ) : (
                        <span style={{ color: "var(--text-muted)" }}>0%</span>
                      )}
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link href={`/admin/products/edit/${prod._id}`} className="edit card-btn">
                          Sửa
                        </Link>
                        <button onClick={() => handleDelete(prod._id)} className="delete card-btn" style={{marginLeft: 10}}>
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
            Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, filteredProducts.length)} trong tổng số {filteredProducts.length} sản phẩm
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
