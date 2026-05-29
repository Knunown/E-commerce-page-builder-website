import React, { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { fetchJSON } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';

export default function AdminAnalytics() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeChart, setActiveChart] = useState("weekly"); // 'weekly', 'monthly', 'yearly'

  useEffect(() => {
    if (!authLoading && user && user.role === "admin") {
      loadData();
    }
  }, [authLoading, user]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [summaryData, chartsData] = await Promise.all([
        fetchJSON("/api/orders/analytics/summary"),
        fetchJSON("/api/orders/analytics/charts")
      ]);
      setStats(summaryData);
      setChartData(chartsData);
    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.1)', 
          backdropFilter: 'blur(10px)',
          padding: '10px', 
          border: '1px solid var(--glass-border)',
          borderRadius: '10px',
          color: '#fff'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold' }}>{label}</p>
          <p style={{ margin: 0, color: 'var(--emerald-light)' }}>
            Doanh thu: {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) return (
    <AdminLayout title="Phân tích hệ thống">
      <div style={{ color: "#fff", padding: "40px", textAlign: "center" }}>
        <div className="loader" style={{ marginBottom: "20px" }}></div>
        Đang tải dữ liệu thống kê...
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout title="Phân tích hệ thống">
      

      {/* Thống kê hệ thống */}
      <h2 style={{ color: "#fff", marginBottom: "20px", fontSize: "1.5rem" }}>Thống kê hệ thống</h2>
      <div className="stats-grid" style={{ marginBottom: "40px" }}>
        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Người dùng</h3>
              <div className="stat-value">{stats?.totalUsers}</div>
              <span className="stat-label" style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Tổng số tài khoản</span>
            </div>
            <div className="stat-icon purple">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Sản phẩm</h3>
              <div className="stat-value">{stats?.totalProducts}</div>
              <span className="stat-label" style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Tổng số sản phẩm</span>
            </div>
            <div className="stat-icon orange">
              <svg viewBox="0 0 24 24" fill="none" stroke="#fb923c" strokeWidth="2">
                <path d="M21 8V21H3V8M1 3H23V8H1V3ZM10 12H14" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Thống kê doanh thu theo biểu đồ */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 style={{ color: "#fff", margin: 0, fontSize: "1.5rem" }}>Biểu đồ doanh thu</h2>
        <div style={{ display: "flex", gap: "10px" }}>
          <button 
            onClick={() => setActiveChart("weekly")}
            style={{
              padding: "8px 15px",
              borderRadius: "8px",
              border: "1px solid var(--glass-border)",
              background: activeChart === "weekly" ? "var(--primary)" : "rgba(255,255,255,0.05)",
              color: "#fff",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            Tuần
          </button>
          <button 
            onClick={() => setActiveChart("monthly")}
            style={{
              padding: "8px 15px",
              borderRadius: "8px",
              border: "1px solid var(--glass-border)",
              background: activeChart === "monthly" ? "var(--primary)" : "rgba(255,255,255,0.05)",
              color: "#fff",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            Tháng
          </button>
          <button 
            onClick={() => setActiveChart("yearly")}
            style={{
              padding: "8px 15px",
              borderRadius: "8px",
              border: "1px solid var(--glass-border)",
              background: activeChart === "yearly" ? "var(--primary)" : "rgba(255,255,255,0.05)",
              color: "#fff",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            Năm
          </button>
        </div>
      </div>

      <div className="glass-card" style={{ padding: "30px", marginBottom: "40px", height: "400px" }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData?.[activeChart] || []}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="_id" 
              stroke="var(--text-muted)" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="var(--text-muted)" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="var(--primary)" 
              fillOpacity={1} 
              fill="url(#colorRevenue)" 
              strokeWidth={3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Doanh thu */}
      <h2 style={{ color: "#fff", marginBottom: "20px", fontSize: "1.5rem" }}>Thống kê doanh thu</h2>
      <div className="stats-grid">
        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Hôm nay</h3>
              <div className="stat-value" style={{ fontSize: "1.2rem" }}>{formatCurrency(stats?.dailyRevenue)}</div>
              <span className="stat-label" style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Doanh thu ngày</span>
            </div>
            <div className="stat-icon cyan">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--emerald-light)" strokeWidth="2">
                <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Tuần này</h3>
              <div className="stat-value" style={{ fontSize: "1.2rem" }}>{formatCurrency(stats?.weeklyRevenue)}</div>
              <span className="stat-label" style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Doanh thu tuần</span>
            </div>
            <div className="stat-icon magenta">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
                <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Tháng này</h3>
              <div className="stat-value" style={{ fontSize: "1.2rem" }}>{formatCurrency(stats?.monthlyRevenue)}</div>
              <span className="stat-label" style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Doanh thu tháng</span>
            </div>
            <div className="stat-icon purple">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="2">
                <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Tổng doanh thu</h3>
              <div className="stat-value" style={{ fontSize: "1.2rem", color: "var(--emerald-light)" }}>{formatCurrency(stats?.totalRevenue)}</div>
              <span className="stat-label" style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Tất cả thời gian</span>
            </div>
            <div className="stat-icon green">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
                <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Số lượng hàng bán được */}
      <h2 style={{ color: "#fff", margin: "40px 0 20px 0", fontSize: "1.5rem" }}>Số lượng hàng bán được</h2>
      <div className="stats-grid">
        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Hôm nay</h3>
              <div className="stat-value">{stats?.dailyItemsSold} sản phẩm</div>
            </div>
            <div className="stat-icon blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Tuần này</h3>
              <div className="stat-value">{stats?.weeklyItemsSold} sản phẩm</div>
            </div>
            <div className="stat-icon orange">
              <svg viewBox="0 0 24 24" fill="none" stroke="#fb923c" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Tháng này</h3>
              <div className="stat-value">{stats?.monthlyItemsSold} sản phẩm</div>
            </div>
            <div className="stat-icon red">
              <svg viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Tổng số lượng</h3>
              <div className="stat-value" style={{ color: "var(--gold)" }}>{stats?.totalItemsSold} sản phẩm</div>
            </div>
            <div className="stat-icon gold">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Số lượng hàng đã hủy */}
      <h2 style={{ color: "#fff", margin: "40px 0 20px 0", fontSize: "1.5rem" }}>Số lượng hàng đã hủy</h2>
      <div className="stats-grid">
        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Hôm nay</h3>
              <div className="stat-value">{stats?.dailyItemsCancelled} sản phẩm</div>
            </div>
            <div className="stat-icon blue" style={{ background: "rgba(239, 68, 68, 0.1)" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M18 10l-6 6m0-6l6 6"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Tuần này</h3>
              <div className="stat-value">{stats?.weeklyItemsCancelled} sản phẩm</div>
            </div>
            <div className="stat-icon orange" style={{ background: "rgba(239, 68, 68, 0.1)" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M18 10l-6 6m0-6l6 6"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Tháng này</h3>
              <div className="stat-value">{stats?.monthlyItemsCancelled} sản phẩm</div>
            </div>
            <div className="stat-icon red" style={{ background: "rgba(239, 68, 68, 0.1)" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M18 10l-6 6m0-6l6 6"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-3d stat-card">
          <div className="stat-card-inner">
            <div className="stat-info">
              <h3>Tổng số lượng hủy</h3>
              <div className="stat-value" style={{ color: "var(--danger)" }}>{stats?.totalItemsCancelled} sản phẩm</div>
            </div>
            <div className="stat-icon gold" style={{ background: "rgba(239, 68, 68, 0.1)" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M18 10l-6 6m0-6l6 6"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <section className="bottom-grid">
                
                <div className="glass-card">
                    <div className="card-header">
                        <div>
                            <h2 className="card-title">Tỷ lệ mua hàng</h2>
                            <p className="card-subtitle">Thống kê tỷ lệ mua, hủy hàng</p>
                        </div>
                    </div>
                    <div className="donut-container">
                        <div className="donut-chart">
                            <svg width="140" height="140" viewBox="0 0 140 140">
                                <circle className="donut-bg" cx="70" cy="70" r="54"/>
                                {/* Đã giao - Xanh */}
                                <circle className="donut-segment" cx="70" cy="70" r="54" stroke="var(--emerald)" stroke-dasharray={`${(stats?.delivered || 0) * 339.3} 339.3`} stroke-dashoffset="0"/>
                                {/* Đang xử lý - Vàng */}
                                <circle className="donut-segment" cx="70" cy="70" r="54" stroke="var(--warning)" stroke-dasharray={`${(stats?.preparing || 0) * 339.3} 339.3`} stroke-dashoffset={`-${(stats?.delivered || 0) * 339.3}`}/>
                                {/* Đã hủy - Đỏ */}
                                <circle className="donut-segment" cx="70" cy="70" r="54" stroke="var(--danger)" stroke-dasharray={`${(stats?.cancelled || 0) * 339.3} 339.3`} stroke-dashoffset={`-${((stats?.delivered || 0)+(stats?.preparing || 0)) * 339.3}`}/>
                            </svg>
                            <div className="donut-center">
                                <div className="donut-label">Tỷ lệ mua hàng</div>
                            </div>
                        </div>
                        <div className="donut-legend">
                            <div className="legend-item">
                                <span className="legend-color" style={{ background: "var(--emerald)" }}></span>
                                <span>Mua hàng {((stats?.delivered || 0) * 100).toFixed(2)}%</span>
                            </div>
                            <div className="legend-item">
                                <span className="legend-color" style={{ background: "var(--warning)" }}></span>
                                <span>Đang xử lý {((stats?.preparing || 0) * 100).toFixed(2)}%</span>
                            </div>
                            <div className="legend-item">
                                <span className="legend-color" style={{ background: "var(--danger)" }}></span>
                                <span>Hủy hàng {((stats?.cancelled || 0) * 100).toFixed(2)}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
    </AdminLayout>
  );
}
