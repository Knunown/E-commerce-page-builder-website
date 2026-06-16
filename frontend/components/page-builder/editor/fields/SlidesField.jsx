
import React from "react";
import { btnStyle, styleLabel } from "../../styles";

const SlidesField = ({ label, value = [], onChange }) => {
  const addSlide = () => {
    const newSlides = [...value, { imageUrl: "", link: "" }];
    onChange(newSlides);
  };

  const removeSlide = (index) => {
    const newSlides = value.filter((_, i) => i !== index);
    onChange(newSlides);
  };

  const updateSlide = (index, field, val) => {
    const newSlides = [...value];
    newSlides[index] = { ...newSlides[index], [field]: val };
    onChange(newSlides);
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ ...styleLabel, fontSize: 12, marginBottom: 10 }}>{label}</label>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {value.map((slide, index) => (
          <div key={index} style={{ background: "rgba(255,255,255,0.05)", padding: 12, borderRadius: 8, border: "1px solid var(--glass-border)", position: "relative" }}>
            <button 
              onClick={() => removeSlide(index)}
              style={{ position: "absolute", top: 8, right: 8, background: "none", border: "none", color: "var(--danger)", cursor: "pointer" }}
            >✕</button>
            <div style={{ marginBottom: 8 }}>
              <label style={{ ...styleLabel, fontSize: 9 }}>Ảnh Slide {index + 1}</label>
              <input 
                type="text" 
                value={slide.imageUrl || ""} 
                onChange={(e) => updateSlide(index, "imageUrl", e.target.value)} 
                className="admin-form-input" 
                placeholder="URL hình ảnh..."
                style={{ fontSize: 12 }}
              />
            </div>
            <div>
              <label style={{ ...styleLabel, fontSize: 9 }}>Link chuyển hướng</label>
              <input 
                type="text" 
                value={slide.link || ""} 
                onChange={(e) => updateSlide(index, "link", e.target.value)} 
                className="admin-form-input" 
                placeholder="URL liên kết (tùy chọn)..."
                style={{ fontSize: 12 }}
              />
            </div>
          </div>
        ))}
        <button 
          onClick={addSlide}
          style={{ ...btnStyle, width: "100%", marginTop: 5, background: "var(--emerald)", color: "white", border: "none" }}
        >+ Thêm Slide mới</button>
      </div>
    </div>
  );
};

export default SlidesField;
