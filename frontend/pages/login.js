import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";

import UserLayout from "../components/UserLayout";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Redirect away from login page if user is already logged in
    if (router.isReady && !loading && user) {
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    }
  }, [user, loading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success("Đăng nhập thành công!");
    } catch (err) {
      toast.error(err.message || "Đăng nhập thất bại");
    }
  };

  if (loading || (!loading && user)) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#fff', color: '#333' }}>Đang chuyển hướng...</div>;
  }

  return (
    <UserLayout title="Đăng nhập - ToyShop">
      <div className="login-page">
        <div className="login-container">
          <div className="login-card">
            <div className="login-header">
              <div className="login-logo">
                <span className="logo-crown">👑</span>
              </div>
              <h1 className="login-title">Chào mừng trở lại</h1>
              <p className="login-subtitle">Đăng nhập để nhận nhiều ưu đãi hấp dẫn</p>
            </div>

            <form onSubmit={handleSubmit}>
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

              <div className="form-group">
                <div className="form-label-row">
                  <label className="form-label">Mật khẩu</label>
                  <Link href="/forgot-password" style={{ color: "var(--red)", fontSize: "13px", fontWeight: "600" }}>
                    Quên mật khẩu?
                  </Link>
                </div>
                <input 
                  type="password" 
                  className="form-input" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
              
              <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "10px" }}>
                Đăng nhập ngay
              </button>
            </form>

            <p className="login-footer">
              Chưa có tài khoản? <Link href="/register" style={{ color: "var(--red)", fontWeight: 700 }}>Đăng ký ngay</Link>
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
        .form-group {
          margin-bottom: 20px;
        }
        .form-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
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
