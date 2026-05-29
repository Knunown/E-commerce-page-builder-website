import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { fetchJSON } from "../../lib/api";
import BlockRenderer from "../../components/BlockRenderer";
import UserLayout from "../../components/UserLayout";
import { useAuth } from "../../context/AuthContext";

export default function PageBySlug() {
  const router = useRouter();
  const { user } = useAuth();
  const { slug } = router.query;
  const [page, setPage] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (slug) {
      setLoading(true);
      fetchJSON(`/api/pages/${slug}`)
        .then((data) => {
          if (data) {
            // Kiểm tra quyền xem: Nếu trang chưa xuất bản, chỉ cho phép Admin xem
            if (!data.published && (!user || user.role !== "admin")) {
              setNotFound(true);
            } else {
              setPage(data);
              setNotFound(false);
            }
          } else {
            setNotFound(true);
          }
        })
        .catch(() => {
          setNotFound(true);
        })
        .finally(() => {
          setLoading(false);
        });

      fetchJSON(`/api/products?limit=1000`)
        .then((data) => setProducts(data.products || []))
        .catch(() => setProducts([]));
    }
  }, [slug, user]);

  if (loading) {
    return (
      <UserLayout title="Đang tải...">
        <div style={{ padding: "100px 20px", textAlign: "center", color: "var(--text-secondary)" }}>
          <div className="loader" style={{ marginBottom: 20 }}></div>
          <p>Đang tải nội dung trang...</p>
        </div>
      </UserLayout>
    );
  }

  if (notFound || !page) {
    return (
      <UserLayout title="404 - Không tìm thấy trang">
        <div style={{ padding: "100px 20px", textAlign: "center" }}>
          <h1 style={{ fontSize: "4rem", marginBottom: "20px", color: "var(--primary)" }}>404</h1>
          <h2 style={{ marginBottom: "20px" }}>Rất tiếc, trang bạn tìm kiếm không tồn tại</h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "30px" }}>
            Đường dẫn có thể bị sai hoặc trang đã bị gỡ bỏ.
          </p>
          <button 
            onClick={() => router.push("/")}
            className="card-btn"
            style={{ padding: "12px 30px", fontSize: "16px" }}
          >
            Quay lại trang chủ
          </button>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout title={page.title}>
      {page && !page.published && (
        <div style={{
          background: "linear-gradient(90deg, #f59e0b, #d97706)",
          color: "white",
          textAlign: "center",
          padding: "10px",
          fontWeight: "bold",
          fontSize: "14px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
        }}>
          ⚠️ CHẾ ĐỘ XEM TRƯỚC: Trang này đang ở trạng thái bản nháp và chỉ hiển thị với quản trị viên.
        </div>
      )}
      <main>
        {Array.isArray(page.blocks) &&
          page.blocks.map((b, i) => (
            <BlockRenderer key={i} block={b} products={products} />
          ))}
      </main>
    </UserLayout>
  );
}
