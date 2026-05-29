import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "../context/AuthContext";
import { fetchJSON } from "../lib/api";
import { toast } from "react-hot-toast";

import UserLayout from "../components/UserLayout";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1: Register, 2: Verify OTP, 3: Success
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();

    // Kiểm tra độ mạnh mật khẩu
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
    if (!passwordRegex.test(password)) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số!");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp!");
      return;
    }

    setLoading(true);
    try {
      const res = await register({ name, email, password, phone, address });
      toast.success(res.message || "Mã OTP đã được gửi!");
      setStep(2);
    } catch (err) {
      toast.error(err.message || "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetchJSON("/api/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp }),
      });
      toast.success(res.message || "Xác minh thành công!");
      setStep(3);
    } catch (err) {
      toast.error(err.message || "Xác minh thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      const res = await fetchJSON("/api/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      toast.success(res.message || "Mã OTP đã được gửi lại!");
    } catch (err) {
      toast.error(err.message || "Không thể gửi lại mã");
    }
  };

  return (
    <UserLayout title="Đăng ký - ToyShop">
      <div className="login-page">
        <div className="login-container">
          <div className="login-card">
            <div className="login-header">
              <div className="login-logo">
                <span className="logo-crown">👑</span>
              </div>
              <h1 className="login-title">
                {step === 1 && "Tạo tài khoản mới"}
                {step === 2 && "Xác minh Email"}
                {step === 3 && "Hoàn tất!"}
              </h1>
              <p className="login-subtitle">
                {step === 1 && "Tham gia cùng ToyShop để nhận ưu đãi"}
                {step === 2 && `Nhập mã xác minh đã gửi đến ${email}`}
                {step === 3 && "Tài khoản của bạn đã sẵn sàng"}
              </p>
            </div>

            {step === 1 && (
              <form onSubmit={handleRegister}>
                <div className="form-group">
                  <label className="form-label">Họ và tên <span className="required">*</span></label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Nguyễn Văn A" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Địa chỉ Email <span className="required">*</span></label>
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="name@gmail.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mật khẩu <span className="required">*</span></label>
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Xác nhận mật khẩu <span className="required">*</span></label>
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="••••••••" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Số điện thoại</label>
                  <input 
                    type="tel" 
                    className="form-input" 
                    placeholder="+84" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Địa chỉ</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Số 123, Đường ABC..." 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", marginTop: "10px" }}>
                  {loading ? "Đang xử lý..." : "Đăng ký ngay"}
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleVerifyOtp}>
                <div className="form-group">
                  <label className="form-label" style={{ textAlign: "center" }}>
                    Nhập mã 6 chữ số
                  </label>
                  <input 
                    type="text" 
                    className="form-input" 
                    style={{ 
                      textAlign: "center",
                      fontSize: "24px", 
                      letterSpacing: "8px", 
                      fontWeight: "bold",
                      border: "2px solid var(--red)"
                    }}
                    maxLength={6}
                    placeholder="000000" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    required 
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", marginBottom: "15px" }}>
                  {loading ? "Đang kiểm tra..." : "Xác minh tài khoản"}
                </button>

                <div style={{ textAlign: "center" }}>
                  <button 
                    type="button" 
                    onClick={handleResendOtp}
                    style={{ background: "none", border: "none", color: "var(--red)", cursor: "pointer", fontSize: "14px", fontWeight: "600" }}
                  >
                    Gửi lại mã xác minh
                  </button>
                </div>
              </form>
            )}

            {step === 3 && (
              <div style={{ textAlign: "center" }}>
                <Link href="/login" className="btn-primary" style={{ display: "block", textAlign: "center" }}>
                  Đăng nhập ngay
                </Link>
              </div>
            )}

            <p className="login-footer">
              {step === 1 ? (
                <>
                  Đã có tài khoản? <Link href="/login" style={{ color: "var(--red)", fontWeight: 700 }}>Đăng nhập</Link>
                </>
              ) : step === 2 ? (
                <button 
                  onClick={() => setStep(1)} 
                  style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: "14px" }}
                >
                  ← Quay lại thay đổi thông tin
                </button>
              ) : null}
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 80vh;
          padding: 40px 20px;
          background: linear-gradient(135deg, #fff5f5 0%, #fff9f5 100%);
        }
        .login-container {
          width: 100%;
          max-width: 440px;
        }
        .login-card {
          background: #fff;
          padding: 40px;
          border-radius: var(--radius-lg);
          box-shadow: 0 10px 40px rgba(0,0,0,0.05);
          border: 1px solid var(--border);
        }
        .login-header {
          text-align: center;
          margin-bottom: 30px;
        }
        .login-logo {
          width: 70px;
          height: 70px;
          background: #fff0f2;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px;
          font-size: 32px;
          border: 2px solid var(--red);
        }
        .login-title {
          font-family: 'Quicksand', sans-serif;
          font-size: 26px;
          font-weight: 700;
          color: var(--text);
          margin-bottom: 8px;
        }
        .login-subtitle {
          font-size: 14px;
          color: var(--muted);
        }
        .error-alert {
          background: #fff1f2;
          color: #e11d48;
          padding: 12px;
          border-radius: 10px;
          font-size: 14px;
          text-align: center;
          margin-bottom: 20px;
          border: 1px solid #fee2e2;
        }
        .success-alert {
          background: #f0fdf4;
          color: #16a34a;
          padding: 12px;
          border-radius: 10px;
          font-size: 14px;
          text-align: center;
          margin-bottom: 20px;
          border: 1px solid #dcfce7;
        }
        .form-group {
          margin-bottom: 20px;
        }
        .form-label {
          display: block;
          font-size: 14px;
          font-weight: 700;
          color: var(--text);
          margin-bottom: 8px;
        }
        .form-input {
          width: 100%;
          padding: 12px 16px;
          border-radius: var(--radius);
          border: 2px solid var(--border);
          background: #fafafa;
          color: var(--text);
          outline: none;
          transition: border-color 0.2s;
          font-family: inherit;
        }
        .form-input:focus {
          border-color: var(--red);
          background: #fff;
        }
        .login-footer {
          text-align: center;
          margin-top: 24px;
          font-size: 14px;
          color: var(--muted);
        }
      `}</style>
    </UserLayout>
  );
}
