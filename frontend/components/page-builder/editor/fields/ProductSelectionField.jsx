
import React, { useState, useEffect } from "react";
import { fetchJSON } from "../../../../lib/api";
import { toast } from "react-hot-toast";
import { styleLabel } from "../../styles";

const ProductSelectionField = ({ label, value = [], onChange }) => {
  const [allProducts, setAllProducts] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchJSON("/api/products?limit=1000")
      .then(data => setAllProducts(data.products || []))
      .catch(console.error);
  }, []);

  const addProduct = (id) => {
    if (value.length >= 8) {
      toast.error("Tối đa chỉ được chọn 8 sản phẩm!");
      return;
    }
    if (id && !value.includes(id)) {
      onChange([...value, id]);
    }
    setIsOpen(false);
  };

  const removeProduct = (id) => {
    onChange(value.filter(v => v !== id));
  };

  const filteredProducts = allProducts.filter(p => 
    !value.includes(p._id) && 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ ...styleLabel, fontSize: 12, marginBottom: 10 }}>{label} ({value.length}/8)</label>
      
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {value.map(id => {
          const prod = allProducts.find(p => p._id === id);
          return (
            <div key={id} style={{ background: "var(--emerald)", color: "white", padding: "4px 10px", borderRadius: 20, fontSize: 11, display: "flex", alignItems: "center", gap: 6 }}>
              <span>{prod ? prod.name : "Đang tải..."}</span>
              <span onClick={() => removeProduct(id)} style={{ cursor: "pointer", fontWeight: "bold" }}>✕</span>
            </div>
          );
        })}
      </div>

      <div className="custom-select">
        <div 
          className={`sel-trigger ${isOpen ? 'open' : ''}`} 
          onClick={() => value.length < 8 && setIsOpen(!isOpen)}
          style={{ opacity: value.length >= 8 ? 0.6 : 1, cursor: value.length >= 8 ? "not-allowed" : "pointer" }}
        >
          <span className={`sel-label-text ${value.length === 0 ? 'placeholder' : ''}`}>
            {value.length >= 8 ? "Đã đạt giới hạn 8 sản phẩm" : "Tìm và thêm sản phẩm..."}
          </span>
          <svg className="sel-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 6l4 4 4-4" />
          </svg>
        </div>

        {isOpen && (
          <div className="sel-dropdown open">
            <div className="sel-search-wrap">
              <input 
                className="sel-search" 
                type="text" 
                placeholder="🔍  Tìm tên sản phẩm..." 
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="sel-options">
              {filteredProducts.length > 0 ? (
                filteredProducts.map(p => (
                  <div key={p._id} className="sel-option" onClick={() => addProduct(p._id)}>
                    <span className="opt-text">{p.name}</span>
                    <span style={{ fontSize: 11, opacity: 0.6 }}>{p.price.toLocaleString()}đ</span>
                  </div>
                ))
              ) : (
                <div className="no-results">Không tìm thấy sản phẩm nào</div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {isOpen && <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }} onClick={() => setIsOpen(false)} />}
    </div>
  );
};

export default ProductSelectionField;
