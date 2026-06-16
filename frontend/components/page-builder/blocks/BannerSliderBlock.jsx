
import React from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

function BannerSliderBlock({ props }) {
  const { slides = [], autoplay = true, delay = 3000 } = props.content || {};
  const style = props.style || {};

  if (slides.length === 0) {
    return (
      <div style={{ padding: "40px", textAlign: "center", background: "#f5f5f5", borderRadius: "12px" }}>
        Chưa có banner nào được thêm.
      </div>
    );
  }

  return (
    <div style={{ ...style, width: "100%", overflow: "hidden" }}>
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        navigation
        pagination={{ clickable: true }}
        autoplay={autoplay === "true" || autoplay === true ? { delay: Number(delay), disableOnInteraction: false } : false}
        style={{
          borderRadius: style.borderRadius || "12px",
          overflow: "hidden",
          "--swiper-navigation-color": "#fff",
          "--swiper-pagination-color": "var(--red)"
        }}
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index}>
            {slide.link ? (
              <Link href={slide.link}>
                <img 
                  src={slide.imageUrl} 
                  alt={`Banner ${index + 1}`} 
                  style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }} 
                />
              </Link>
            ) : (
              <img 
                src={slide.imageUrl} 
                alt={`Banner ${index + 1}`} 
                style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }} 
              />
            )}
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default BannerSliderBlock;
