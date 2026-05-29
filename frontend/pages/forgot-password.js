import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { fetchJSON } from "../lib/api";
import { toast } from "react-hot-toast";

import UserLayout from "../components/UserLayout";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password, 3: Success
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetchJSON("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      toast.success(res.message || "Mã OTP đã được gửi!");
      setStep(2);
    } catch (err) {
      toast.error(err.message || "Không thể gửi yêu cầu");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }

    setLoading(true);
    try {
      const res = await fetchJSON("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email, otp, password }),
      });
      toast.success(res.message || "Mật khẩu đã được cập nhật!");
      setStep(3);
    } catch (err) {
      toast.error(err.message || "Đặt lại mật khẩu thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <UserLayout title="Quên mật khẩu - ToyShop">
      <div className="login-page">
        <div className="login-container">
          <div className="login-card">
            <div className="login-header">
              <div className="login-logo">
                <span className="logo-crown">👑</span>
              </div>
              <h1 className="login-title">
                {step === 1 && "Quên mật khẩu?"}
                {step === 2 && "Đặt lại mật khẩu"}
                {step === 3 && "Thành công!"}
              </h1>
              <p className="login-subtitle">
                {step === 1 && "Đừng lo, ToyShop sẽ giúp bạn khôi phục"}
                {step === 2 && `Nhập mã OTP đã gửi đến ${email}`}
                {step === 3 && "Mật khẩu của bạn đã được cập nhật"}
              </p>
            </div>

            {step === 1 && (
              <form onSubmit={handleRequestOtp}>
                <div className="form-group">
                  <label className="form-label">Địa chỉ Email</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="name@gmail.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", marginTop: "10px" }}>
                  {loading ? "Đang gửi..." : "Gửi mã OTP"}
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleResetPassword}>
                <div className="form-group">
                  <label className="form-label" style={{ textAlign: "center" }}>
                    Nhập mã OTP 6 chữ số
                  </label>
                  <input 
                    type="text" 
                    className="form-input" 
                    style={{ 
                      textAlign: "center",
                      fontSize: "20px", 
                      letterSpacing: "4px", 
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

                <div className="form-group">
                  <label className="form-label">Mật khẩu mới</label>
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
                  <label className="form-label">Xác nhận mật khẩu</label>
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="••••••••" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required 
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", marginTop: "10px" }}>
                  {loading ? "Đang xử lý..." : "Đặt lại mật khẩu"}
                </button>
              </form>
            )}

            {step === 3 && (
              <div style={{ textAlign: "center" }}>
                <Link href="/login" className="btn-primary" style={{ display: "block", textAlign: "center" }}>
                  Quay lại đăng nhập
                </Link>
              </div>
            )}

            <p className="login-footer">
              <Link href="/login" style={{ color: "var(--red)", fontWeight: 700 }}>
                ← Quay lại đăng nhập
              </Link>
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
