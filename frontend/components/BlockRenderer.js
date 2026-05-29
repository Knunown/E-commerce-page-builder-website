import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { fetchJSON } from "../lib/api";
import Link from "next/link";

// Swiper imports for Banner Slider
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

// --- Sub-components for each block type ---

function LayoutBlock({ block, products }) {
  const { layout, columnStyles = [] } = block.props.settings || {};
  const style = block.props.style || {};
  
  return (
    <section style={{ display: "flex", gap: "20px", flexWrap: "wrap", ...style }}>
      {block.columns.map((col, i) => {
        const colStyle = columnStyles[i] || {};
        const colLayoutValue = layout?.[i] || 1;
        
        // Xác định class CSS cho các layout đặc biệt (5-col, 6-col)
        let columnClass = "";
        if (block.columns.length === 5) columnClass = "grid-5-col";
        if (block.columns.length === 6) columnClass = "grid-6-col";

        return (
          <div key={i} className={columnClass} style={{ 
            flex: colLayoutValue, 
            minWidth: 0,
            maxWidth: block.columns.length > 1 ? `${(100 / block.columns.length).toFixed(2)}%` : "100%",
            backgroundColor: colStyle.backgroundColor,
            paddingTop: colStyle.paddingTop,
            paddingRight: colStyle.paddingRight,
            paddingBottom: colStyle.paddingBottom,
            paddingLeft: colStyle.paddingLeft,
            marginTop: colStyle.marginTop,
            marginRight: colStyle.marginRight,
            marginBottom: colStyle.marginBottom,
            marginLeft: colStyle.marginLeft,
            borderRadius: colStyle.borderRadius,
            width: colStyle.width,
            height: colStyle.height,
            overflow: "hidden"
          }}>
            {col.map(childBlock => (
              <BlockRenderer key={childBlock.id} block={childBlock} products={products} />
            ))}
          </div>
        );
      })}
    </section>
  );
}

function HeroBlock({ props }) {
  const { headline, subheadline } = props.content || {};
  const style = props.style || {};
  
  return (
    <section style={{ 
      background: style.backgroundColor || "#eee", 
      textAlign: "center", 
      padding: "60px 20px",
      ...style 
    }}>
      <h1 style={{ fontSize: "2.5rem", marginBottom: "16px" }}>{headline || "Headline"}</h1>
      <p style={{ fontSize: "1.2rem" }}>{subheadline || ""}</p>
    </section>
  );
}

function TextBlock({ props }) {
  const { text, tag = "div" } = props.content || {};
  const style = props.style || {};
  
  // Mặc định font-family cho đồ chơi nếu không có
  const finalStyle = {
    lineHeight: 1.6,
    ...style
  };

  return (
    <div 
      className="ql-editor" 
      style={{ ...finalStyle, padding: 0 }}
      dangerouslySetInnerHTML={{ __html: text || "" }} 
    />
  );
}

function ImageBlock({ props }) {
  const { url, alt, link } = props.content || {};
  const style = props.style || {};
  
  if (!url) return null;

  const imageElement = (
    <img 
      src={url} 
      alt={alt || "page content"} 
      style={{ 
        width: style.width || "100%", 
        height: style.height || "auto", 
        objectFit: style.objectFit || "cover",
        borderRadius: style.borderRadius || "0px",
        display: "block",
        cursor: link ? "pointer" : "default",
        transition: "opacity 0.2s ease"
      }} 
      onMouseOver={(e) => link && (e.target.style.opacity = "0.8")}
      onMouseOut={(e) => link && (e.target.style.opacity = "1")}
    />
  );

  return (
    <div style={{ ...style, width: "100%", height: "auto" }}>
      {link ? (
        <a href={link} target={link.startsWith('http') ? "_blank" : "_self"} rel="noopener noreferrer">
          {imageElement}
        </a>
      ) : (
        imageElement
      )}
    </div>
  );
}

function ProductGridBlock({ props, products: allProducts = [] }) {
  const { title, productIds = [] } = props.content || {};
  const style = props.style || {};
  const [displayProducts, setDisplayProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProducts = async () => {
      if (productIds.length === 0) {
        setDisplayProducts([]);
        return;
      }

      setLoading(true);
      try {
        let filtered = [];
        // Lọc từ allProducts nếu đã có, hoặc fetch mới
        if (allProducts.length > 0) {
          const manualProducts = allProducts.filter(p => productIds.includes(p._id));
          // Sắp xếp theo đúng thứ tự đã chọn
          filtered = productIds.map(id => manualProducts.find(p => p._id === id)).filter(Boolean);
        } else {
          const data = await fetchJSON("/api/products?limit=1000");
          const products = data.products || [];
          const manualProducts = products.filter(p => productIds.includes(p._id));
          filtered = productIds.map(id => manualProducts.find(p => p._id === id)).filter(Boolean);
        }
        setDisplayProducts(filtered);
      } catch (error) {
        console.error("Lỗi tải sản phẩm cho ProductGridBlock:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [allProducts, productIds]);
  
  return (
    <section style={{ ...style }}>
      <div className="container">
        {title && <h2 style={{ marginBottom: "24px", fontSize: "24px", fontWeight: "800" }}>{title}</h2>}
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--muted)" }}>Đang tải sản phẩm...</div>
        ) : displayProducts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--muted)", background: "rgba(0,0,0,0.05)", borderRadius: "12px" }}>
            Chưa có sản phẩm nào được chọn.
          </div>
        ) : (
          <div className="products-grid">
            {displayProducts.map(p => (
              <ProductCard key={p._id} prod={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ButtonBlock({ props }) {
  const { label, url } = props.content || {};
  const style = props.style || {};
  
  // Tách backgroundColor ra để không áp dụng vào div bao ngoài
  const { backgroundColor, ...wrapperStyle } = style;
  
  return (
    <div style={{ 
      ...wrapperStyle, 
      display: style.textAlign === 'center' ? 'flex' : 'block', 
      justifyContent: style.textAlign === 'center' ? 'center' : 'flex-start' 
    }}>
      <a 
        href={url} 
        style={{
          display: "inline-block",
          padding: `${style.paddingTop || "10px"} ${style.paddingRight || "20px"} ${style.paddingBottom || "10px"} ${style.paddingLeft || "20px"}`,
          backgroundColor: backgroundColor || "#0070f3",
          color: style.color || "#ffffff",
          fontSize: style.fontSize,
          borderRadius: style.borderRadius || "4px",
          textDecoration: "none",
          fontWeight: "600",
          transition: "opacity 0.2s"
        }}
        onMouseOver={(e) => (e.target.style.opacity = "0.8")}
        onMouseOut={(e) => (e.target.style.opacity = "1")}
      >
        {label}
      </a>
    </div>
  );
}

function LinkBlock({ props }) {
  const { text, url } = props.content || {};
  const style = props.style || {};
  
  return (
    <a href={url || "#"} style={{ display: "inline-block", ...style }}>
      {text || ""}
    </a>
  );
}

function VideoBlock({ props }) {
  const { url, platform } = props.content || {};
  const style = props.style || {};
  
  const getVideoEmbedUrl = (url, platform) => {
    if (!url) return null;
    if (platform === "youtube") {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = url.match(regExp);
      return match && match[2].length === 11 ? `https://www.youtube.com/embed/${match[2]}` : null;
    }
    if (platform === "vimeo") {
      const regExp = /vimeo\.com\/([0-9]+)/;
      const match = url.match(regExp);
      return match ? `https://player.vimeo.com/video/${match[1]}` : null;
    }
    return url;
  };
  
  const embedUrl = getVideoEmbedUrl(url, platform);
  
  return (
    <div style={style}>
      {embedUrl ? (
        <iframe
          width="100%"
          height="100%"
          src={embedUrl}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ borderRadius: "8px", aspectRatio: "16/9" }}
        ></iframe>
      ) : (
        <div style={{ padding: 20, background: "#eee", textAlign: "center" }}>Invalid Video URL</div>
      )}
    </div>
  );
}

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

function ProductSliderBlock({ props, products: allProducts = [] }) {
  const { title, productIds = [], autoplay = false, delay = 3000 } = props.content || {};
  const style = props.style || {};
  const [displayProducts, setDisplayProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (productIds.length > 0) {
      setLoading(true);
      // Lấy thông tin chi tiết cho từng sản phẩm được chọn
      const fetchSelectedProducts = async () => {
        try {
          // Có thể lọc từ allProducts nếu đã có, hoặc fetch mới
          if (allProducts.length > 0) {
            const filtered = allProducts.filter(p => productIds.includes(p._id));
            // Sắp xếp theo đúng thứ tự đã chọn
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

// --- Block Map ---
const BLOCK_MAP = {
  layout: LayoutBlock,
  hero: HeroBlock,
  text: TextBlock,
  image: ImageBlock,
  productGrid: ProductGridBlock,
  button: ButtonBlock,
  link: LinkBlock,
  video: VideoBlock,
  bannerSlider: BannerSliderBlock,
  productSlider: ProductSliderBlock
};

// --- Master Renderer ---
export default function BlockRenderer({ block, products = [] }) {
  if (!block || !block.type) return null;

  const Component = BLOCK_MAP[block.type];
  if (!Component) return null;

  return <Component block={block} props={block.props} products={products} />;
}
