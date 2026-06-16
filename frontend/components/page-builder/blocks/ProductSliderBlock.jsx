
import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { fetchJSON } from "../../../lib/api";
import ProductCard from "../../ProductCard";

function ProductSliderBlock({ props, products: allProducts = [] }) {
  const { title, productIds = [], autoplay = false, delay = 3000 } = props.content || {};
  const style = props.style || {};
  const [displayProducts, setDisplayProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (productIds.length > 0) {
      setLoading(true);
      const fetchSelectedProducts = async () => {
        try {
          if (allProducts.length > 0) {
            const filtered = allProducts.filter(p => productIds.includes(p._id));
            const sorted = productIds.map(id => filtered.find(p => p._id === id)).filter(Boolean);
            setDisplayProducts(sorted);
          } else {
            const data = await fetchJSON("/api/products?limit=1000");
            const products = data.products || [];
            const filtered = products.filter(p => productIds.includes(p._id));
            const sorted = productIds.map(id => filtered.find(p => p._id === id)).filter(Boolean);
            setDisplayProducts(sorted);
          }
        } catch (error) {
          console.error("Lỗi tải sản phẩm cho ProductSliderBlock:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchSelectedProducts();
    } else {
      setDisplayProducts([]);
    }
  }, [productIds, allProducts]);

  if (productIds.length === 0) {
    return (
      <div style={{ padding: "40px", textAlign: "center", background: "#f5f5f5", borderRadius: "12px" }}>
        Chưa có sản phẩm nào được chọn cho slider.
      </div>
    );
  }

  return (
    <section style={{ ...style }}>
      <div className="container">
        {title && <h2 style={{ marginBottom: "24px", fontSize: "24px", fontWeight: "800" }}>{title}</h2>}
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--muted)" }}>Đang tải sản phẩm...</div>
        ) : (
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            breakpoints={{
              640: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              1024: { slidesPerView: 4 }
            }}
            navigation
            pagination={{ clickable: true }}
            autoplay={autoplay === "true" || autoplay === true ? { delay: Number(delay), disableOnInteraction: false } : false}
            style={{
              padding: "10px 0 40px 0",
              "--swiper-navigation-color": "var(--primary)",
              "--swiper-pagination-color": "var(--red)"
            }}
          >
            {displayProducts.map(p => (
              <SwiperSlide key={p._id}>
                <ProductCard prod={p} />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  );
}

export default ProductSliderBlock;
