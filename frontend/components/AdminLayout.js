import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Head from "next/head";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout({ children, title = "Admin Dashboard" }) {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState("dark");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  if (loading || !user || user.role !== "admin") {
    return (
      <div style={{ 
        height: "100vh", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center",
        background: "#0f172a",
        color: "#fff"
      }}>
        Đang xác thực...
      </div>
    );
  }

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
    router.push("/login");
  };

  return (
    <div className="admin-body">
      <Head>
        <title>{`${title} - GlassAdmin`}</title>
        <link rel="stylesheet" href="/admin.css" />
      </Head>

      <div className="background"></div>
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      <div className="orb orb-3"></div>

      <div className="dashboard">
        {/* Sidebar */}
        <aside className={`sidebar ${isSidebarOpen ? "open" : ""}`} id="sidebar">
          <div className="sidebar-header">
            <div className="logo">A</div>
            <span className="logo-text">ADMIN</span>
          </div>

          <ul className="nav-menu">
            <li className="nav-item">
              <Link href="/" className="nav-link">
                <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                Quay lại Cửa hàng
              </Link>
            </li>
            <li className="nav-section">
              <span className="nav-section-title">MENU CHÍNH</span>
              <ul>
                <li className="nav-item">
                  <Link href="/admin" className={`nav-link ${router.pathname === "/admin" ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                      <rect x="14" y="14" width="7" height="7" rx="1" />
                    </svg>
                    Quản lý trang
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/products" className={`nav-link ${router.pathname.startsWith("/admin/products") ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                      <path d="M3 6h18" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    Sản phẩm
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/categories" className={`nav-link ${router.pathname.startsWith("/admin/categories") ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                    </svg>
                    Danh mục
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/brands" className={`nav-link ${router.pathname.startsWith("/admin/brands") ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg>
                    Thương Hiệu
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/orders" className={`nav-link ${router.pathname.startsWith("/admin/orders") ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                    Đơn hàng
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/users" className={`nav-link ${router.pathname.startsWith("/admin/users") ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    Tài Khoản
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/page-builder" className={`nav-link ${router.pathname === "/admin/page-builder" ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    Page Builder
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/analytics" className={`nav-link ${router.pathname === "/admin/analytics" ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg>
                    Phân Tích
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/chat" className={`nav-link ${router.pathname === "/admin/chat" ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    Hỗ trợ khách hàng
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/admin/menus" className={`nav-link ${router.pathname.startsWith("/admin/menus") ? "active" : ""}`}>
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <line x1="4" y1="9" x2="20" y2="9" />
                      <line x1="4" y1="15" x2="20" y2="15" />
                      <line x1="10" y1="3" x2="8" y2="21" />
                      <line x1="16" y1="3" x2="14" y2="21" />
                    </svg>
                    Menu Header
                  </Link>
                </li>
              </ul>
            </li>

            <li className="nav-section">
              <span className="nav-section-title">TÀI KHOẢN</span>
              <ul>
                <li className="nav-item">
                  <a href="#" onClick={handleLogout} className="nav-link">
                    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Đăng xuất
                  </a>
                </li>
              </ul>
            </li>
          </ul>

          <div className="sidebar-footer">
            <div className="user-profile">
              <div className="user-avatar">{user?.name?.substring(0, 2).toUpperCase() || "AD"}</div>
              <div className="user-info">
                <div className="user-name">{user?.name || "Administrator"}</div>
                <div className="user-role">{user?.role || "Admin"}</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {/* Top Navbar */}
          <nav className="navbar">
            <h1 className="page-title">{title}</h1>
            <div className="navbar-right">
              <Link href="/" className="nav-btn" title="Quay lại cửa hàng">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 20, height: 20 }}>
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </Link>
              {/* <button className="nav-btn" onClick={toggleTheme} title="Toggle Light/Dark Mode">
                {theme === "dark" ? (
                  <svg className="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2" /><path d="M12 20v2" />
                    <path d="M4.93 4.93l1.41 1.41" /><path d="M17.66 17.66l1.41 1.41" />
                    <path d="M2 12h2" /><path d="M20 12h2" />
                    <path d="M6.34 17.66l-1.41 1.41" /><path d="M19.07 4.93l-1.41 1.41" />
                  </svg>
                ) : (
                  <svg className="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button> */}
              <button className="nav-btn mobile-menu-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            </div>
          </nav>

          {children}
        </main>
      </div>

      <style jsx global>{`
        /* Reset Next.js defaults if they conflict */
        body {
          margin: 0;
          padding: 0;
        }
        /* Any specific overrides for Next.js */
      `}</style>
    </div>
  );
}
