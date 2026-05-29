import React, { useEffect } from "react";
import { useRouter } from "next/router";
import PageBuilder from "../../components/PageBuilder";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";

export default function AdminPageBuilder() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { edit: editSlug } = router.query;

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) return <div style={{ color: "white", padding: 20 }}>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  return (
    <AdminLayout title={editSlug ? `Sửa trang: ${editSlug}` : "Tạo trang mới"}>
      <div className="glass-card" style={{ padding: 0, overflow: "visible" }}>
        <PageBuilder />
      </div>
      <div style={{ marginTop: 24, color: "var(--text-muted)", fontSize: 14 }}>
        Sau khi lưu, bạn có thể xem trang tại: <code>/pages/[slug]</code>
      </div>
    </AdminLayout>
  );
}
