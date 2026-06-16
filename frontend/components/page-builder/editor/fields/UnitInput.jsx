
import React from "react";
import { styleLabel } from "../../styles";

const UnitInput = ({ value, onChange, label }) => {
  const match = (value || "").match(/^(\d+)(px|%|em|rem|pt|cm|vh|vw)$/);
  const num = match ? match[1] : (parseInt(value) || 0);
  const unit = match ? match[2] : (value?.includes("%") ? "%" : "px");

  return (
    <div>
      {label && <label style={styleLabel}>{label}</label>}
      <div style={{ display: "flex", gap: 4 }}>
        <input 
          type="number" 
          value={num} 
          onChange={(e) => onChange(`${e.target.value}${unit}`)} 
          className="admin-form-input"
          style={{ flex: 1 }} 
        />
        <select 
          value={unit} 
          onChange={(e) => onChange(`${num}${e.target.value}`)} 
          className="admin-form-input"
          style={{ width: "75px" }}
        >
          <option value="px">px</option>
          <option value="%">%</option>
          <option value="em">em</option>
          <option value="rem">rem</option>
          <option value="pt">pt</option>
          <option value="cm">cm</option>
          <option value="vh">vh</option>
          <option value="vw">vw</option>
        </select>
      </div>
    </div>
  );
};

export default UnitInput;
