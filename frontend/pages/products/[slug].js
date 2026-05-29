import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { fetchJSON } from "../../lib/api";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import UserLayout from "../../components/UserLayout";
import ProductCard from "../../components/ProductCard";
import { toast } from "react-hot-toast";

export default function ProductDetail() {
  const router = useRouter();
  const { slug } = router.query;
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    if (slug) {
      fetchJSON(`/api/products/${slug}`).then(data => {
        setProduct(data);
        if (data.category?.slug) {
          fetchRelatedProducts(data.category.slug, data._id);
        }
      }).catch(() => setProduct(null));
    }
  }, [slug]);

  const fetchRelatedProducts = async (categorySlug, currentProductId) => {
    try {
      const data = await fetchJSON(`/api/products?category=${categorySlug}`);
      const products = data.products || [];
      // Lọc bỏ sản phẩm hiện tại và chỉ lấy tối đa 4 sản phẩm
      const filtered = products.filter(p => p._id !== currentProductId).slice(0, 4);
      setRelatedProducts(filtered);
    } catch (error) {
      console.error("Lỗi tải sản phẩm liên quan:", error);
    }
  };

  if (!product) return <UserLayout>Loading...</UserLayout>;

  const hasDiscount = product.discount > 0;
  const discountedPrice = hasDiscount 
    ? Math.round(product.price * (1 - product.discount / 100)) 
    : product.price;

  const handleAddToCart = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng!");
      router.push("/login");
      return;
    }
    if (product.countInStock > 0) {
      addToCart(product, qty);
    }
  };

  return (
    <UserLayout title={product.name}>
      <div className="container" style={{ padding: "40px 20px" }}>
        <div style={{ marginBottom: 20, display: "flex", gap: 10, fontSize: 14 }}>
          <Link href="/" style={{ color: "var(--muted)" }}>Trang chủ</Link>
          <span style={{ color: "var(--muted)" }}>/</span>
          <Link href={`/category/${product.category?.slug}`} style={{ color: "var(--muted)" }}>{product.category?.name}</Link>
          <span style={{ color: "var(--muted)" }}>/</span>
          <span style={{ color: "var(--text)", fontWeight: 700 }}>{product.name}</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
          <div className="product-image-container" style={{ background: "#fff", padding: 20, borderRadius: 20, boxShadow: "0 10px 30px rgba(0,0,0,0.05)" }}>
            <img src={product.imageUrl} alt={product.name} style={{ width: "100%", borderRadius: 15, objectFit: "cover" }} />
          </div>
          <div className="product-info">
            <div style={{ marginBottom: 10 }}>
              <Link href={`/brand/${product.brand?.slug}`} style={{ 
                color: "var(--red)", 
                fontWeight: 800, 
                fontSize: 14, 
                textTransform: "uppercase",
                letterSpacing: 1
              }}>
                {product.brand?.name || "KINDOM"}
              </Link>
            </div>
            <h1 style={{ fontSize: 32, marginBottom: 15, color: "var(--text)", fontFamily: "'Quicksand', sans-serif", fontWeight: 700 }}>{product.name}</h1>
            
            <div style={{ display: "flex", alignItems: "center", gap: 15, marginBottom: 15 }}>
              <div style={{ color: "#ffd600", fontSize: "20px" }}>
                {"★".repeat(Math.round(product.rating || 0)) + "☆".repeat(5 - Math.round(product.rating || 0))}
              </div>
              <span style={{ color: "var(--muted)", fontSize: "14px" }}>({product.numReviews || 0} đánh giá)</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 20 }}>
              <div className="product-price" style={{ fontSize: 32, color: "var(--red)", fontWeight: 900 }}>
                {discountedPrice.toLocaleString("vi-VN")} ₫
              </div>
              {hasDiscount && (
                <div style={{ fontSize: 18, color: "var(--muted)", textDecoration: "line-through", fontWeight: 600 }}>
                  {product.price.toLocaleString("vi-VN")} ₫
                </div>
              )}
              {hasDiscount && (
                <div style={{ 
                  background: "var(--red)", 
                  color: "#fff", 
                  padding: "4px 12px", 
                  borderRadius: 50, 
                  fontSize: 14, 
                  fontWeight: 800 
                }}>
                  -{product.discount}%
                </div>
              )}
              <Link href={`/category/${product.category?.slug}`}>
                <div style={{ 
                  background: "var(--blue-lt)", 
                  color: "var(--blue)", 
                  padding: "4px 12px", 
                  borderRadius: 50, 
                  fontSize: 12, 
                  fontWeight: 800,
                  cursor: "pointer"
                }}>
                  {product.category?.name}
                </div>
              </Link>
            </div>

            <p style={{ color: "var(--muted)", lineHeight: 1.8, marginBottom: 30, fontSize: 16 }}>{product.description}</p>
            
            <div style={{ marginBottom: 25 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 15, marginBottom: 10 }}>
                <span style={{ fontWeight: 700, color: "var(--text)" }}>Trạng thái:</span>
                <span style={{ 
                  color: product.countInStock > 0 ? "var(--success)" : "var(--danger)", 
                  fontWeight: 800 
                }}>
                  {product.countInStock > 0 ? `Còn hàng (${product.countInStock})` : "Hết hàng"}
                </span>
              </div>

              {product.countInStock > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
                  <span style={{ fontWeight: 700, color: "var(--text)" }}>Số lượng:</span>
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    background: "#f0f0f0", 
                    borderRadius: 50, 
                    padding: "5px 15px" 
                  }}>
                    <button 
                      onClick={() => setQty(Math.max(1, qty - 1))}
                      style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer", padding: "0 10px" }}
                    >
                      −
                    </button>
                    <input 
                      type="number" 
                      value={qty} 
                      readOnly
                      style={{ 
                        width: 40, 
                        textAlign: "center", 
                        border: "none", 
                        background: "none", 
                        fontSize: 16, 
                        fontWeight: 800,
                        appearance: "none",
                        margin: 0
                      }} 
                    />
                    <button 
                      onClick={() => setQty(Math.min(product.countInStock, qty + 1))}
                      style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer", padding: "0 10px" }}
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 30 }}>
              <button 
                className="btn-primary" 
                onClick={handleAddToCart}
                disabled={product.countInStock === 0}
                style={{ 
                  width: "100%", 
                  padding: "18px", 
                  fontSize: 18, 
                  borderRadius: 50,
                  opacity: product.countInStock === 0 ? 0.5 : 1,
                  cursor: product.countInStock === 0 ? "not-allowed" : "pointer"
                }}
              >
                {product.countInStock > 0 ? "THÊM VÀO GIỎ HÀNG" : "HẾT HÀNG"}
              </button>
            </div>

            <div style={{ marginTop: 30, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "var(--muted)" }}>
                <span style={{ fontSize: 20 }}>🚚</span> Miễn phí vận chuyển
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "var(--muted)" }}>
                <span style={{ fontSize: 20 }}>🛡️</span> Bảo hành chính hãng
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div style={{ marginTop: 60, background: "#fff", padding: 40, borderRadius: 25, boxShadow: "0 10px 30px rgba(0,0,0,0.05)" }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 30, display: "flex", alignItems: "center", gap: 15 }}>
            Khách hàng đánh giá
            <span style={{ fontSize: 16, background: "var(--red)", color: "#fff", padding: "2px 10px", borderRadius: 50 }}>{product.numReviews || 0}</span>
          </h2>

          {product.reviews && product.reviews.length > 0 ? (
            <div style={{ display: "grid", gap: 30 }}>
              {product.reviews.map((review, idx) => (
                <div key={idx} style={{ paddingBottom: 30, borderBottom: idx === product.reviews.length - 1 ? "none" : "1px solid #f0f0f0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{review.name}</div>
                    <div style={{ color: "#ffd600" }}>
                      {"★".repeat(review.rating) + "☆".repeat(5 - review.rating)}
                    </div>
                  </div>
                  <div style={{ color: "#999", fontSize: 12, marginBottom: 10 }}>
                    {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                  </div>
                  <p style={{ color: "var(--text)", lineHeight: 1.6 }}>{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#999" }}>
              <div style={{ fontSize: 40, marginBottom: 15 }}>💬</div>
              Chưa có đánh giá nào cho sản phẩm này.
            </div>
          )}
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: 80 }}>
            <div className="section-header" style={{ marginBottom: 30, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: 28, fontWeight: 800 }}>Sản phẩm liên quan</h2>
              <Link href={`/category/${product.category?.slug}`} className="view-all" style={{ color: "var(--red)", fontWeight: 700, textDecoration: "none" }}>
                Xem tất cả →
              </Link>
            </div>
            <div className="products-grid" style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", 
              gap: "25px" 
            }}>
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} prod={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
}
