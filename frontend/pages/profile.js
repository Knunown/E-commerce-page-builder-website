import React, { useEffect, useState } from "react";
import UserLayout from "../components/UserLayout";
import { fetchJSON } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/router";
import { toast } from "react-hot-toast";

export default function Profile() {
  const { user, loading: authLoading, setUser } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    birthday: "",
    gender: ""
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    } else if (user) {
      loadProfile();
    }
  }, [user, authLoading]);

  const loadProfile = async () => {
    try {
      const data = await fetchJSON("/api/profile");
      setFormData({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        birthday: data.birthday ? data.birthday.split("T")[0] : "",
        gender: data.gender || ""
      });
    } catch (error) {
      toast.error("Không thể tải thông tin cá nhân");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetchJSON("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          birthday: formData.birthday,
          gender: formData.gender
        })
      });
      
      setUser(prev => ({ ...prev, name: formData.name }));
      toast.success(response.message || "Cập nhật thành công!");
    } catch (error) {
      toast.error(error.message || "Lỗi khi cập nhật thông tin");
    } finally {
      setSubmitting(false);
    }
  };

  // Giao diện khi đang tải dữ liệu (Đã làm đẹp lại mượt mà hơn)
  if (authLoading || loading) {
    return (
      <UserLayout title="Đang tải...">
        <div className="loading-container">
          <div className="custom-spinner"></div>
          <p>Đang tải thông tin cá nhân của bạn...</p>
        </div>
        <style jsx>{`
          .loading-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 60vh;
            font-family: system-ui, sans-serif;
          }
          .custom-spinner {
            width: 45px;
            height: 45px;
            border: 3.5px solid #f3f3f3;
            border-top: 3.5px solid var(--red, #e8192c);
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 20px;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          p {
            color: #666;
            font-size: 15px;
            font-weight: 500;
          }
        `}</style>
      </UserLayout>
    );
  }

  return (
    <UserLayout title="Thông tin cá nhân">
      <div className="profile-wrapper">
        <div className="profile-container">
          
          <div className="profile-header">
            <h1>THÔNG TIN CÁ NHÂN</h1>
            <p className="subtitle">Quản lý và cập nhật thông tin tài khoản của bạn</p>
          </div>

          <div className="profile-card">
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                
                {/* Họ và tên */}
                <div className="form-group">
                  <label>Họ và tên <span className="required">*</span></label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Nhập họ và tên đầy đủ"
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="form-group">
                  <label>Email <span className="note">(Không thể thay đổi)</span></label>
                  <div className="input-wrapper disabled-wrapper">
                    <input
                      type="email"
                      value={formData.email}
                      disabled
                    />
                  </div>
                </div>

                {/* Số điện thoại */}
                <div className="form-group">
                  <label>Số điện thoại <span className="required">*</span></label>
                  <div className="input-wrapper">
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Nhập số điện thoại (ví dụ: 0912345678)"
                      required
                    />
                  </div>
                </div>

                {/* Ngày sinh */}
                <div className="form-group">
                  <label>Ngày sinh</label>
                  <div className="input-wrapper">
                    <input
                      type="date"
                      value={formData.birthday}
                      onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
                    />
                  </div>
                </div>

                {/* Giới tính */}
                <div className="form-group">
                  <label>Giới tính</label>
                  <div className="input-wrapper">
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    >
                      <option value="">Chọn giới tính</option>
                      <option value="male">Nam</option>
                      <option value="female">Nữ</option>
                      <option value="other">Khác</option>
                    </select>
                  </div>
                </div>

                {/* Địa chỉ */}
                <div className="form-group full-width">
                  <label>Địa chỉ giao hàng mặc định <span className="required">*</span></label>
                  <div className="input-wrapper">
                    <textarea
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Nhập chi tiết địa chỉ nhận hàng của bạn (Số nhà, đường, phường/xã...)"
                      required
                    />
                  </div>
                </div>
                
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-submit"
                >
                  {submitting ? (
                    <span className="btn-loading-content">
                      <span className="mini-spinner"></span> Đang lưu...
                    </span>
                  ) : (
                    "LƯU THÔNG TIN"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Toàn bộ CSS Scoped giúp nâng cấp giao diện chuẩn hiện đại */}
      <style jsx>{`
        .profile-wrapper {
          background: #f8fafc; /* Nền xám nhạt giúp card trắng nổi bật hẳn lên */
          padding: 60px 20px;
          min-height: 80vh;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .profile-container {
          max-width: 800px;
          margin: 0 auto;
        }
        .profile-header {
          text-align: center;
          margin-bottom: 35px;
        }
        .profile-header h1 {
          font-size: 26px;
          font-weight: 850;
          color: var(--red, #e8192c);
          letter-spacing: 0.5px;
          margin: 0 0 8px 0;
        }
        .profile-header .subtitle {
          color: #64748b;
          font-size: 14px;
          margin: 0;
        }
        .profile-card {
          background: #ffffff;
          padding: 40px;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 10px 15px -3px rgba(0, 0, 0, 0.03);
          border: 1px solid #edf2f7;
        }
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
        }
        .form-group.full-width {
          grid-column: span 2;
        }
        label {
          font-size: 14px;
          font-weight: 600;
          color: #334155;
          margin-bottom: 8px;
        }
        label .required {
          color: #ef4444;
        }
        label .note {
          font-weight: 400;
          font-size: 12px;
          color: #94a3b8;
          font-style: italic;
        }
        .input-wrapper input, 
        .input-wrapper textarea,
        .input-wrapper select {
          width: 100%;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1px solid #cbd5e1;
          font-size: 15px;
          color: #1e293b;
          background-color: #fff;
          outline: none;
          transition: all 0.2s ease-in-out;
          box-sizing: border-box;
        }
        .input-wrapper textarea {
          min-height: 110px;
          resize: vertical;
          font-family: inherit;
        }
        /* Hiệu ứng focus mượt mà chuẩn UI/UX hiện đại */
        .input-wrapper input:focus, 
        .input-wrapper textarea:focus,
        .input-wrapper select:focus {
          border-color: var(--red, #e8192c);
          box-shadow: 0 0 0 4px rgba(232, 25, 44, 0.1);
        }
        /* Trạng thái input bị vô hiệu hóa (Email) */
        .disabled-wrapper input {
          background: #f1f5f9;
          border-color: #e2e8f0;
          color: #64748b;
          cursor: not-allowed;
        }
        .form-actions {
          margin-top: 35px;
          text-align: right;
        }
        .btn-submit {
          padding: 14px 45px;
          background: var(--red, #e8192c);
          color: #ffffff;
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          letter-spacing: 0.5px;
          box-shadow: 0 4px 14px rgba(232, 25, 44, 0.25);
          transition: all 0.2s ease;
        }
        .btn-submit:hover {
          background: #d01222;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(232, 25, 44, 0.35);
        }
        .btn-submit:active {
          transform: translateY(1px);
        }
        .btn-submit:disabled {
          background: #cbd5e1;
          color: #94a3b8;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        .btn-loading-content {
          display: flex;
          align-items: center;
          gap: 8px;
          justify-content: center;
        }
        .mini-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid #ffffff;
          border-top: 2px solid transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        /* Responsive cho Mobile: Chuyển 2 cột thành 1 cột */
        @media (max-width: 768px) {
          .profile-wrapper {
            padding: 30px 15px;
          }
          .profile-card {
            padding: 25px 20px;
          }
          .form-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .form-group.full-width {
            grid-column: span 1;
          }
          .form-actions {
            text-align: center;
          }
          .btn-submit {
            width: 100%;
          }
        }
      `}</style>
    </UserLayout>
  );
}