import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { fetchJSON, uploadFile } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function BrandForm() {
  const router = useRouter();
  const { id } = router.query;
  const isEdit = !!id;
  const { user, loading: authLoading } = useAuth();
  
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    logoUrl: ""
  });
  const [loading, setLoading] = useState(isEdit);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (isEdit && user && user.role === "admin") {
      const loadBrand = async () => {
        try {
          const data = await fetchJSON(`/api/brands/${id}`);
          setFormData({
            name: data.name,
            slug: data.slug,
            logoUrl: data.logoUrl || ""
          });
        } catch (error) {
          toast.error("Lỗi tải thông tin thương hiệu");
          router.push("/admin/brands");
        } finally {
          setLoading(false);
        }
      };
      loadBrand();
    }
  }, [id, isEdit, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      let currentLogoUrl = formData.logoUrl;

      if (selectedFile) {
        const fileData = new FormData();
        fileData.append("image", selectedFile);
        const uploadRes = await uploadFile("/api/upload", fileData);
        currentLogoUrl = uploadRes.imageUrl;
      }

      const url = isEdit ? `/api/brands/${id}` : "/api/brands";
      const method = isEdit ? "PUT" : "POST";
      
      await fetchJSON(url, {
        method,
        body: JSON.stringify({ ...formData, logoUrl: currentLogoUrl })
      });

      toast.success(`Đã ${isEdit ? "cập nhật" : "tạo"} thương hiệu thành công`);
      router.push("/admin/brands");
    } catch (error) {
      toast.error("Lỗi: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files.length === 0) {
      setSelectedFile(null);
      setPreviewUrl("");
      return;
    }
    const file = e.target.files[0];
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  return (
    <AdminLayout title={isEdit ? "Sửa thương hiệu" : "Thêm thương hiệu"}>
      <div className="navbar" style={{ marginBottom: 30 }}>
        <h2 className="page-title">{isEdit ? "Sửa thương hiệu" : "Thêm thương hiệu mới"}</h2>
      </div>

      <div className="glass-card" style={{ maxWidth: 600 }}>
        <form onSubmit={handleSubmit} style={{ padding: 20 }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Tên thương hiệu</label>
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
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Logo</label>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              {(previewUrl || formData.logoUrl) && 
                <img src={previewUrl || formData.logoUrl} alt="Preview" style={{ width: 100, height: 100, borderRadius: 10, objectFit: "contain" }} />
              }
              <div style={{ flex: 1 }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="admin-form-input"
                  style={{ cursor: "pointer" }}
                />
                {uploading && <p style={{ marginTop: 10, color: "var(--emerald)" }}>Đang xử lý...</p>}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 15 }}>
            <button type="submit" className="card-btn active" style={{ flex: 1 }} disabled={uploading}>
              {uploading ? "Đang lưu..." : (isEdit ? "Cập nhật" : "Lưu thương hiệu")}
            </button>
            <button type="button" onClick={() => router.push("/admin/brands")} className="card-btn" style={{ flex: 1 }} disabled={uploading}>
              Hủy
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
