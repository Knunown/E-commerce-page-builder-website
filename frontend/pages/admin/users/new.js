import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { fetchJSON } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import AdminLayout from "../../../components/AdminLayout";
import { toast } from "react-hot-toast";

export default function UserForm() {
  const router = useRouter();
  const { id } = router.query;
  const isEdit = !!id;
  const { user: currentUser, loading: authLoading } = useAuth();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    emailVerified: false,
    phone: "",
    address: ""
  });
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!authLoading && (!currentUser || currentUser.role !== "admin")) {
      router.push("/login");
    }
  }, [currentUser, authLoading, router]);

  useEffect(() => {
    if (isEdit && currentUser && currentUser.role === "admin") {
      const loadUser = async () => {
        try {
          const data = await fetchJSON(`/api/users/${id}`);
          setFormData({
            name: data.name,
            email: data.email,
            password: "", // Đừng để password hiện ra
            role: data.role,
            emailVerified: data.emailVerified || false,
            phone: data.phone || "",
            address: data.address || ""
          });
        } catch (error) {
          toast.error("Lỗi tải thông tin người dùng");
          router.push("/admin/users");
        } finally {
          setLoading(false);
        }
      };
      loadUser();
    }
  }, [id, isEdit, currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Kiểm tra độ mạnh mật khẩu (chỉ kiểm tra nếu tạo mới hoặc nếu có nhập mật khẩu mới khi sửa)
    if (!isEdit || formData.password) {
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
      if (!passwordRegex.test(formData.password)) {
        toast.error("Mật khẩu phải có ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số!");
        return;
      }
    }

    try {
      const url = isEdit ? `/api/users/${id}` : "/api/users";
      const method = isEdit ? "PUT" : "POST";
      
      const payload = { ...formData };
      if (isEdit && !payload.password) delete payload.password;

      await fetchJSON(url, {
        method,
        body: JSON.stringify(payload)
      });
      toast.success(`Đã ${isEdit ? "cập nhật" : "tạo"} người dùng thành công`);
      router.push("/admin/users");
    } catch (error) {
      toast.error("Lỗi: " + error.message);
    }
  };

  if (authLoading || loading) return <div style={{ padding: 20, color: "white" }}>Đang tải...</div>;
  if (!currentUser || currentUser.role !== "admin") return null;

  return (
    <AdminLayout title={isEdit ? "Sửa người dùng" : "Thêm người dùng"}>
      <div className="navbar" style={{ marginBottom: 30 }}>
        <h2 className="page-title">{isEdit ? "Sửa người dùng" : "Thêm người dùng mới"}</h2>
      </div>

      <div className="glass-card" style={{ maxWidth: 600 }}>
        <form onSubmit={handleSubmit} style={{ padding: 20 }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Họ tên</label>
            <input
              type="text"
              className="admin-form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Email</label>
            <input
              type="email"
              className="admin-form-input"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Số điện thoại (Tùy chọn)</label>
            <input
              type="text"
              className="admin-form-input"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="Nhập số điện thoại..."
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Địa chỉ (Tùy chọn)</label>
            <textarea
              className="admin-form-input"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Nhập địa chỉ..."
              rows={2}
              style={{ height: "auto" }}
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>
              Mật khẩu {isEdit && "(Để trống nếu không muốn đổi)"}
            </label>
            <input
              type="password"
              className="admin-form-input"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required={!isEdit}
              placeholder="Min 6 ký tự, gồm chữ hoa, thường và số"
            />
            <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "5px" }}>
              * Yêu cầu: Ít nhất 6 ký tự, 1 chữ hoa, 1 chữ thường và 1 chữ số.
            </p>
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, color: "var(--text-muted)" }}>Vai trò</label>
            <select
              className="admin-form-input"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="user">User (Customer)</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div style={{ marginBottom: 30, display: "flex", alignItems: "center", gap: "10px" }}>
            <input
              type="checkbox"
              id="emailVerified"
              checked={formData.emailVerified}
              onChange={(e) => setFormData({ ...formData, emailVerified: e.target.checked })}
              style={{ width: "20px", height: "20px", cursor: "pointer" }}
            />
            <label htmlFor="emailVerified" style={{ color: "var(--text-muted)", cursor: "pointer" }}>
              Xác minh tài khoản (Verified)
            </label>
          </div>
          <div style={{ display: "flex", gap: 15 }}>
            <button type="submit" className="card-btn active" style={{ flex: 1 }}>
              {isEdit ? "Cập nhật" : "Lưu người dùng"}
            </button>
            <button type="button" onClick={() => router.push("/admin/users")} className="card-btn" style={{ flex: 1 }}>
              Hủy
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
