import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { fetchJSON, uploadFile } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function ProductForm() {
  const router = useRouter();
  const { id } = router.query;
  const isEdit = !!id;
  const { user, loading: authLoading } = useAuth();
  
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    price: 0,
    discount: 0,
    countInStock: 0,
    category: "",
    brand: "",
    imageUrl: ""
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [cats, brds] = await Promise.all([
          fetchJSON("/api/categories"),
          fetchJSON("/api/brands")
        ]);
        setCategories(cats);
        setBrands(brds);
        
        if (isEdit) {
          const data = await fetchJSON(`/api/products/${id}`);
          setFormData({
            name: data.name,
            slug: data.slug,
            description: data.description || "",
            price: data.price,
            discount: data.discount || 0,
            countInStock: data.countInStock || 0,
            category: data.category?._id || data.category || "",
            brand: data.brand?._id || data.brand || "",
            imageUrl: data.imageUrl || ""
          });
        } else {
          if (cats.length > 0) setFormData(prev => ({ ...prev, category: cats[0]._id }));
          if (brds.length > 0) setFormData(prev => ({ ...prev, brand: brds[0]._id }));
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role === "admin") {
      loadData();
    }
  }, [id, isEdit, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      toast.error("Tên sản phẩm không được để trống");
      return;
    }
    if (formData.price <= 0 || !Number.isInteger(Number(formData.price))) {
      toast.error("Giá sản phẩm phải là số nguyên lớn hơn 0");
      return;
    }
    if (formData.discount < 0 || formData.discount > 100 || !Number.isInteger(Number(formData.discount))) {
      toast.error("Giảm giá phải là số nguyên từ 0 đến 100");
      return;
    }
    if (formData.countInStock < 0 || !Number.isInteger(Number(formData.countInStock))) {
      toast.error("Số lượng tồn kho phải là số nguyên không âm");
      return;
    }

    setUploading(true);
    try {
      let currentImageUrl = formData.imageUrl;

      // Upload file if selected
      if (selectedFile) {
        const fileData = new FormData();
        fileData.append("image", selectedFile);
        const uploadRes = await uploadFile("/api/upload", fileData);
        currentImageUrl = uploadRes.imageUrl;
      }

      const url = isEdit ? `/api/products/${id}` : "/api/products";
      const method = isEdit ? "PUT" : "POST";
      
      await fetchJSON(url, {
        method,
        body: JSON.stringify({ ...formData, imageUrl: currentImageUrl })
      });

      toast.success(`Đã ${isEdit ? "cập nhật" : "tạo"} sản phẩm thành công`);
      router.push("/admin/products");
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
    
    // Create local preview URL
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  // if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  return (
    <AdminLayout title={isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm"}>
      <div className="navbar" style={{ marginBottom: 30 }}>
        <h2 className="page-title">{isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}</h2>
      </div>

      <div className="glass-card" style={{ maxWidth: 800 }}>
        <form onSubmit={handleSubmit} style={{ padding: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Tên sản phẩm</label>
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
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr", gap: 20 }}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Giá</label>
              <input
                type="number"
                min="1"
                step="1"
                className="admin-form-input"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value === "" ? "" : parseInt(e.target.value) })}
                required
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Giảm giá (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                className="admin-form-input"
                value={formData.discount}
                onChange={(e) => setFormData({ ...formData, discount: e.target.value === "" ? "" : parseInt(e.target.value) })}
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Số lượng tồn</label>
              <input
                type="number"
                min="0"
                step="1"
                className="admin-form-input"
                value={formData.countInStock}
                onChange={(e) => setFormData({ ...formData, countInStock: e.target.value === "" ? "" : parseInt(e.target.value) })}
                required
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Danh mục</label>
              <select
                className="admin-form-input"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="">Chọn danh mục</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Thương hiệu</label>
              <select
                className="admin-form-input"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              >
                <option value="">Chọn thương hiệu</option>
                {brands.map(b => (
                  <option key={b._id} value={b._id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Ảnh sản phẩm</label>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              {(previewUrl || formData.imageUrl) && 
                <img src={previewUrl || formData.imageUrl} alt="Preview" style={{ width: 100, height: 100, borderRadius: 10, objectFit: "cover" }} />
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
                {uploading && <p style={{ marginTop: 10, color: "var(--emerald)" }}>Đang xử lý và lưu sản phẩm...</p>}
              </div>
            </div>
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
            <button type="submit" className="card-btn active" style={{ flex: 1 }} disabled={uploading}>
              {uploading ? "Đang lưu..." : (isEdit ? "Cập nhật" : "Lưu sản phẩm")}
            </button>
            <button type="button" onClick={() => router.push("/admin/products")} className="card-btn" style={{ flex: 1 }} disabled={uploading}>
              Hủy
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
