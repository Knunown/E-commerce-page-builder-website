
import React from "react";
import { styleLabel } from "../../styles";

const ColorField = ({ label, value, onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={styleLabel}>{label}</label>
    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
      <input 
        type="color" 
        value={value && value !== "transparent" ? value : "#ffffff"} 
        onChange={(e) => onChange(e.target.value)} 
        className="admin-form-input" 
        style={{ height: 40, width: 60, padding: 2, cursor: "pointer", border: "1px solid var(--glass-border)" }} 
      />
      <div style={{ flex: 1, fontSize: 13, color: "var(--text-secondary)", fontStyle: value === "transparent" ? "italic" : "normal" }}>
        {value === "transparent" || !value ? "Trong suốt (Transparent)" : value}
      </div>
      {(value && value !== "transparent") && (
        <button 
          onClick={() => onChange("transparent")}
          style={{ 
            background: "rgba(239, 68, 68, 0.1)", 
            border: "1px solid rgba(239, 68, 68, 0.2)", 
            color: "var(--danger)", 
            padding: "8px 12px", 
            borderRadius: 8, 
            fontSize: 12, 
            cursor: "pointer",
            transition: "all 0.2s"
          }}
          title="Đặt về trong suốt"
        >
          Xóa
        </button>
      )}
    </div>
  </div>
);

export default ColorField;
