import React, { useEffect, useState } from "react";
import Link from "next/link";
import Head from "next/head";
import { fetchJSON } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

import UserLayout from "../components/UserLayout";
import ProductCard from "../components/ProductCard";

// Swiper imports
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

export default function Home() {
  const [newestProducts, setNewestProducts] = useState([]);
  const [topSellingProducts, setTopSellingProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [newData, topData, catData, brandData] = await Promise.all([
          fetchJSON("/api/products/newest"),
          fetchJSON("/api/products/top-selling"),
          fetchJSON("/api/categories"),
          fetchJSON("/api/brands")
        ]);
        setNewestProducts(newData);
        setTopSellingProducts(topData);
        setCategories(catData);
        setBrands(brandData);
      } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <UserLayout title="Toy">
      {/* HERO */}
      <section className="hero">
        <div className="hero-slide">
          <div className="hero-content">
            {/* <span className="hero-tag">MỚI VỀ THÁNG 3 🌟</span> */}
            <h1>Thế Giới <span>Sáng Tạo</span><br />Cho Bé Yêu</h1>
            <p>Khám phá bộ sưu tập đồ chơi giáo dục và lắp ráp mới nhất, giúp bé phát triển tư duy và kỹ năng mỗi ngày.</p>
            <div className="hero-btns">
              <button className="btn-primary">Xem Ngay Bộ Sưu Tập</button>
              <button className="btn-outline">Tìm Hiểu Thêm</button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-blob"></div>
            <div className="floating-toys">
              <span className="toy toy1">🧸</span>
              <span className="toy toy2">🎨</span>
              <span className="toy toy3">🧩</span>
              <span className="toy toy4">🚀</span>
              <span className="toy toy5">🤖</span>
              <span className="toy toy6">🦖</span>
            </div>
            <div className="hero-badge">
              <span className="badge-num">-50%</span>
              <span className="badge-text">Flash Sale<br />Cuối Tuần</span>
            </div>
          </div>
        </div>
      </section>

      {/* PROMO STRIP */}
      <div className="promo-strip">
        <div className="promo-item">
          <span className="promo-icon">🚚</span>
          <div>
            <strong>Giao Hàng Nhanh</strong>
            <p>Trong 24h nội thành</p>
          </div>
        </div>
        <div className="promo-item">
          <span className="promo-icon">🧩</span>
          <div>
            <strong>Đồ chơi chính hãng</strong>
            <p>Uy tín về thương hiệu</p>
          </div>
        </div>
        <div className="promo-item">
          <span className="promo-icon">🎁</span>
          <div>
            <strong>Gói Quà Miễn Phí</strong>
            <p>Cho mọi đơn hàng</p>
          </div>
        </div>
        <div className="promo-item">
          <span className="promo-icon">📞</span>
          <div>
            <strong>Hỗ Trợ 24/7</strong>
            <p>Hotline: 1900 1234</p>
          </div>
        </div>
      </div>

      {/* CATEGORIES */}
      {/* <section className="section categories-section">
        <div className="container">
          <div className="section-header">
            <h2>Một số danh mục</h2>
            <Link href="/products" className="view-all">Xem tất cả →</Link>
          </div>
          <div className="categories-grid">
            {categories.slice(0, 8).map((cat, idx) => {
              const styles = ['cat-lego', 'cat-barbie', 'cat-cars', 'cat-edu', 'cat-outdoor', 'cat-art', 'cat-board', 'cat-baby'];
              const emojis = ['🧩', '👸', '🏎️', '🧪', '⚽', '🎨', '🎲', '🍼'];
              return (
                <Link key={cat._id} href={`/products?category=${cat.slug}`}>
                  <div className={`cat-card ${styles[idx % styles.length]}`}>
                    <span className="cat-emoji">{emojis[idx % emojis.length]}</span>
                    <span>{cat.name}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section> */}

      {/* BEST SELLING PRODUCTS */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Sản Phẩm Bán Chạy</h2>
          </div>
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            breakpoints={{
              640: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              1024: { slidesPerView: 4 },
            }}
            className="product-slider"
          >
            {topSellingProducts.map(prod => (
              <SwiperSlide key={prod._id}>
                <ProductCard prod={prod} badge="HOT" />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* NEWEST PRODUCTS */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Sản Phẩm Mới Nhất</h2>
          </div>
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            breakpoints={{
              640: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              1024: { slidesPerView: 4 },
            }}
            className="product-slider"
          >
            {newestProducts.map(prod => (
              <SwiperSlide key={prod._id}>
                <ProductCard prod={prod} badge="NEW" />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* BRANDS */}
      <section className="brands-section">
        <div className="container">
          <div className="section-header">
            <h2>Một Số Thương Hiệu</h2>
            {/* <Link href="/products" className="view-all">Xem tất cả →</Link> */}
          </div>
          <div className="brands-grid">
            {brands.slice(0, 8).map(brand => (
              <Link key={brand._id} href={`/products?brand=${brand.slug}`}>
                <div className="brand-logo">
                  {brand.logoUrl ? <img src={brand.logoUrl} alt={brand.name} style={{ maxHeight: 30 }} /> : brand.name}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </UserLayout>
  );
}
