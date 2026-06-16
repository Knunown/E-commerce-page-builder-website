
import React from "react";
import { styleLabel } from "../../styles";

const NumberField = ({ label, value, onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={styleLabel}>{label}</label>
    <input type="number" value={value || 0} onChange={(e) => onChange(Number(e.target.value))} className="admin-form-input" />
  </div>
);

export default NumberField;
