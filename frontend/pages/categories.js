import React, { useEffect, useState } from "react";
import Link from "next/link";
import Head from "next/head";
import { fetchJSON } from "../lib/api";
import UserLayout from "../components/UserLayout";

export default function AllCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJSON("/api/categories")
      .then(data => {
        setCategories(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Lỗi tải danh mục:", err);
        setLoading(false);
      });
  }, []);

  const emojis = ['🧩', '👸', '🏎️', '🧪', '⚽', '🎨', '🎲', '🍼', '🦖', '🤖', '🎮', '🏀'];
  const styles = ['cat-lego', 'cat-barbie', 'cat-cars', 'cat-edu', 'cat-outdoor', 'cat-art', 'cat-board', 'cat-baby'];

  return (
    <UserLayout title="Tất cả danh mục">
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Tất cả danh mục đồ chơi</h2>
            <Link href="/" className="view-all">← Quay lại trang chủ</Link>
          </div>

          {loading ? (
            <div style={{ padding: "100px 0", textAlign: "center", color: "var(--muted)" }}>
              Đang tải danh mục...
            </div>
          ) : (
            <div className="categories-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}>
              {categories.map((cat, idx) => (
                <Link key={cat._id} href={`/products?category=${cat.slug}`}>
                  <div className={`cat-card ${styles[idx % styles.length]}`}>
                    <span className="cat-emoji">{emojis[idx % emojis.length]}</span>
                    <span>{cat.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </UserLayout>
  );
}
