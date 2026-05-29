import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";

const ProductCard = ({ prod, badge }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const isOutOfStock = prod.countInStock <= 0;
  const hasDiscount = prod.discount > 0;
  const discountedPrice = hasDiscount 
    ? Math.round(prod.price * (1 - prod.discount / 100)) 
    : prod.price;

  const handleAddToCart = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng!");
      router.push("/login");
      return;
    }
    addToCart(prod);
  };
  
  return (
    <div className={`product-card ${isOutOfStock ? "out-of-stock" : ""}`} style={{ height: '100%' }}>
      <div className="product-badges">
        {isOutOfStock ? (
          <span className="badge-out-of-stock">HẾT HÀNG</span>
        ) : (
          <>
            {hasDiscount && <span className="badge-sale">-{prod.discount}%</span>}
            {badge && <span className={badge === "NEW" ? "badge-new" : "badge-hot"}>{badge}</span>}
          </>
        )}
      </div>
      <Link href={`/products/${prod.slug}`}>
        <img src={prod.imageUrl || "https://via.placeholder.com/200"} alt={prod.name} className="product-img" />
      </Link>
      <Link href={`/brand/${prod.brand?.slug}`} style={{width:'fit-content'}}>
        <div className="product-brand">{prod.brand?.name || "KINDOM"}</div>
      </Link>
      <Link href={`/products/${prod.slug}`}>
        <h3 className="product-name">{prod.name}</h3>
      </Link>
      <div className="product-rating" style={{ display: "flex", alignItems: "center", gap: "5px", marginBottom: "10px" }}>
        <div style={{ color: "#ffd600", fontSize: "16px" }}>
          {"★".repeat(Math.round(prod.rating || 0)) + "☆".repeat(5 - Math.round(prod.rating || 0))}
        </div>
        <span style={{ color: "var(--muted)", fontSize: "12px" }}>({prod.numReviews || 0})</span>
      </div>
      <div className="product-price">
        <span className="price-current">{Number(discountedPrice).toLocaleString("vi-VN")} ₫</span>
        {hasDiscount && (
          <span className="price-old">{Number(prod.price).toLocaleString("vi-VN")} ₫</span>
        )}
      </div>
      <button 
        className={`btn-add-cart ${isOutOfStock ? "disabled" : ""}`} 
        onClick={handleAddToCart}
        disabled={isOutOfStock}
      >
        {isOutOfStock ? "HẾT HÀNG" : "THÊM VÀO GIỎ"}
      </button>
    </div>
  );
};

export default ProductCard;
