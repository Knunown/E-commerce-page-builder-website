import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function CategoryForm() {
  const router = useRouter();
  const { id } = router.query;
  const isEdit = !!id;
  const { user, loading: authLoading } = useAuth();
  
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: ""
  });
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (isEdit && user && user.role === "admin") {
      const loadCategory = async () => {
        try {
          const data = await fetchJSON(`/api/categories/${id}`);
          setFormData({
            name: data.name,
            slug: data.slug,
            description: data.description || ""
          });
        } catch (error) {
          toast.error("Lỗi tải thông tin danh mục");
          router.push("/admin/categories");
        } finally {
          setLoading(false);
        }
      };
      loadCategory();
    }
  }, [id, isEdit, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isEdit ? `/api/categories/${id}` : "/api/categories";
      const method = isEdit ? "PUT" : "POST";
      await fetchJSON(url, {
        method,
        body: JSON.stringify(formData)
      });
      toast.success(`Đã ${isEdit ? "cập nhật" : "tạo"} danh mục thành công`);
      router.push("/admin/categories");
    } catch (error) {
      toast.error("Lỗi: " + error.message);
    }
  };

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  return (
    <AdminLayout title={isEdit ? "Sửa danh mục" : "Thêm danh mục"}>
      <div className="navbar" style={{ marginBottom: 30 }}>
        <h2 className="page-title">{isEdit ? "Sửa danh mục" : "Thêm danh mục mới"}</h2>
      </div>

      <div className="glass-card" style={{ maxWidth: 600 }}>
        <form onSubmit={handleSubmit} style={{ padding: 20 }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Tên danh mục</label>
            <input
              type="text"
              className="admin-form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Slug (Để trống để tự động tạo)</label>
            <input
              type="text"
              className="admin-form-input"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Mô tả</label>
            <textarea
              className="admin-form-input"
              style={{ minHeight: 100 }}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div style={{ display: "flex", gap: 15 }}>
            <button type="submit" className="card-btn active" style={{ flex: 1 }}>
              {isEdit ? "Cập nhật" : "Lưu danh mục"}
            </button>
            <button type="button" onClick={() => router.push("/admin/categories")} className="card-btn" style={{ flex: 1 }}>
              Hủy
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
