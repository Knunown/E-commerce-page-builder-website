
import React, { useEffect, useState } from "react";
import { fetchJSON } from "../../../lib/api";
import ProductCard from "../../ProductCard";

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
        if (allProducts.length > 0) {
          const manualProducts = allProducts.filter(p => productIds.includes(p._id));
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

export default ProductGridBlock;
