import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function MenuForm() {
  const router = useRouter();
  const { id } = router.query;
  const isEdit = !!id;
  const { user, loading: authLoading } = useAuth();
  
  const [formData, setFormData] = useState({
    title: "",
    url: "",
    order: 0,
    isDropdown: false,
    dropdownType: "none",
    customItems: [],
    isActive: true
  });
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (isEdit && user && user.role === "admin") {
      const loadMenu = async () => {
        try {
          const data = await fetchJSON(`/api/menus/admin/all`);
          const currentMenu = data.find(m => m._id === id);
          if (currentMenu) {
            setFormData({
              title: currentMenu.title,
              url: currentMenu.url,
              order: currentMenu.order,
              isDropdown: currentMenu.isDropdown,
              dropdownType: currentMenu.dropdownType,
              customItems: currentMenu.customItems || [],
              isActive: currentMenu.isActive
            });
          }
        } catch (error) {
          toast.error("Lỗi tải thông tin menu");
          router.push("/admin/menus");
        } finally {
          setLoading(false);
        }
      };
      loadMenu();
    }
  }, [id, isEdit, user]);

  const addCustomItem = () => {
    setFormData({
      ...formData,
      customItems: [...formData.customItems, { title: "", url: "" }]
    });
  };

  const removeCustomItem = (index) => {
    const newItems = [...formData.customItems];
    newItems.splice(index, 1);
    setFormData({ ...formData, customItems: newItems });
  };

  const updateCustomItem = (index, field, value) => {
    const newItems = [...formData.customItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, customItems: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isEdit ? `/api/menus/${id}` : "/api/menus";
      const method = isEdit ? "PUT" : "POST";
      
      await fetchJSON(url, {
        method,
        body: JSON.stringify(formData)
      });

      toast.success(`Đã ${isEdit ? "cập nhật" : "tạo"} menu thành công`);
      router.push("/admin/menus");
    } catch (error) {
      toast.error("Lỗi: " + error.message);
    }
  };

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  return (
    <AdminLayout title={isEdit ? "Sửa Menu" : "Thêm Menu"}>
      <div className="navbar" style={{ marginBottom: 30 }}>
        <h2 className="page-title">{isEdit ? "Sửa mục menu" : "Thêm mục menu mới"}</h2>
      </div>

      <div className="glass-card" style={{ maxWidth: 600 }}>
        <form onSubmit={handleSubmit} style={{ padding: 20 }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Tiêu đề (VD: TRANG CHỦ)</label>
            <input
              type="text"
              className="admin-form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Đường dẫn (VD: / hoặc /products)</label>
            <input
              type="text"
              className="admin-form-input"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              required
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Thứ tự hiển thị</label>
            <input
              type="number"
              className="admin-form-input"
              value={formData.order}
              onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
              required
            />
          </div>
          <div style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="checkbox"
              id="isDropdown"
              checked={formData.isDropdown}
              onChange={(e) => setFormData({ ...formData, isDropdown: e.target.checked })}
              style={{ width: 18, height: 18 }}
            />
            <label htmlFor="isDropdown" style={{ color: "var(--text-muted)", cursor: "pointer" }}>Là Dropdown Menu?</label>
          </div>

          {formData.isDropdown && (
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Loại Dropdown</label>
              <select
                className="admin-form-input"
                value={formData.dropdownType}
                onChange={(e) => setFormData({ ...formData, dropdownType: e.target.value })}
              >
                <option value="none">Không</option>
                <option value="categories">Hiển thị Danh mục (Tự động)</option>
                <option value="brands">Hiển thị Thương hiệu (Tự động)</option>
                <option value="custom">Tùy chỉnh các mục link</option>
              </select>
            </div>
          )}

          {formData.isDropdown && formData.dropdownType === "custom" && (
            <div style={{ marginBottom: 20, padding: 15, background: "rgba(255,255,255,0.05)", borderRadius: 10 }}>
              <label style={{ display: "block", marginBottom: 12, fontWeight: 700 }}>Danh sách mục Dropdown</label>
              {formData.customItems.map((item, index) => (
                <div key={index} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-end" }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 11, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Tiêu đề</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      style={{ padding: "8px 12px" }}
                      value={item.title}
                      onChange={(e) => updateCustomItem(index, "title", e.target.value)}
                      placeholder="VD: Lego"
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 11, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Đường dẫn</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      style={{ padding: "8px 12px" }}
                      value={item.url}
                      onChange={(e) => updateCustomItem(index, "url", e.target.value)}
                      placeholder="VD: /category/lego"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCustomItem(index)}
                    className="card-btn"
                    style={{ padding: "8px", background: "rgba(239, 68, 68, 0.2)", color: "#ef4444", border: "none" }}
                  >
                    🗑️
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addCustomItem}
                className="card-btn"
                style={{ width: "100%", marginTop: 10, fontSize: 13, border: "1px dashed var(--glass-border)" }}
              >
                + Thêm mục mới
              </button>
            </div>
          )}

          <div style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              style={{ width: 18, height: 18 }}
            />
            <label htmlFor="isActive" style={{ color: "var(--text-muted)", cursor: "pointer" }}>Kích hoạt (Hiển thị ngay)</label>
          </div>

          <div style={{ display: "flex", gap: 15 }}>
            <button type="submit" className="card-btn active" style={{ flex: 1 }}>
              {isEdit ? "Cập nhật" : "Lưu mục menu"}
            </button>
            <button type="button" onClick={() => router.push("/admin/menus")} className="card-btn" style={{ flex: 1 }}>
              Hủy
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
