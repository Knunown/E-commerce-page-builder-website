import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";
import Link from "next/link";

export default function AdminMenusList() {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const loadMenus = async () => {
    try {
      const data = await fetchJSON("/api/menus/admin/all");
      setMenus(data);
    } catch (error) {
      toast.error("Lỗi tải danh sách menu: " + error.message);
      console.error("Lỗi tải danh sách menu:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      loadMenus();
    }
  }, [user]);

  const handleDelete = (id) => {
    toast((t) => (
      <div style={{ textAlign: "center" }}>
        <p style={{ margin: "0 0 10px 0", fontWeight: 500 }}>Bạn có chắc chắn muốn xóa mục menu này?</p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await fetchJSON(`/api/menus/${id}`, { method: "DELETE" });
                setMenus(prev => prev.filter((m) => m._id !== id));
                toast.success("Đã xóa mục menu thành công");
              } catch (error) {
                toast.error("Lỗi khi xóa menu: " + error.message);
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

  const toggleActive = async (menu) => {
    try {
      await fetchJSON(`/api/menus/${menu._id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive: !menu.isActive })
      });
      loadMenus();
      toast.success("Đã cập nhật trạng thái");
    } catch (error) {
      toast.error("Lỗi: " + error.message);
    }
  };

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  return (
    <AdminLayout title="Quản lý Menu Header">
      <div className="navbar" style={{ marginBottom: 30, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 className="page-title" style={{ margin: 0 }}>Danh sách Menu Header</h2>
        <Link href="/admin/menus/new" className="card-btn active" style={{ textDecoration: "none" }}>
          + Thêm mục menu mới
        </Link>
      </div>

      <div className="glass-card table-card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Thứ tự</th>
                <th>Tiêu đề</th>
                <th>Đường dẫn</th>
                <th>Dropdown</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {menus.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                    Chưa có mục menu nào.
                  </td>
                </tr>
              ) : (
                menus.map((menu) => (
                  <tr key={menu._id}>
                    <td>{menu.order}</td>
                    <td><strong>{menu.title}</strong></td>
                    <td><code>{menu.url}</code></td>
                    <td>
                      {menu.isDropdown ? (
                        <span className="badge-hot">
                          {menu.dropdownType === "categories" ? "Danh mục" : (menu.dropdownType === "brands" ? "Thương hiệu" : "Tùy chỉnh")}
                        </span>
                      ) : (
                        "Không"
                      )}
                    </td>
                    <td>
                      <button 
                        onClick={() => toggleActive(menu)}
                        className={`card-btn ${menu.isActive ? "active" : ""}`}
                        style={{ padding: "5px 10px", fontSize: 11 }}
                      >
                        {menu.isActive ? "Đang hiện" : "Đang ẩn"}
                      </button>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link href={`/admin/menus/edit/${menu._id}`} className="edit card-btn">
                          Sửa
                        </Link>
                        <button onClick={() => handleDelete(menu._id)} className="delete card-btn" style={{marginLeft: 10}}>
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
      <div style={{ marginTop: 20, color: "var(--text-muted)", fontSize: 14 }}>
        * Menu sẽ được hiển thị theo thứ tự từ nhỏ đến lớn.
      </div>
    </AdminLayout>
  );
}
