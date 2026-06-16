
import React from "react";
import { styleLabel } from "../../styles";

const TextField = ({ label, value, onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={styleLabel}>{label}</label>
    <input type="text" value={value || ""} onChange={(e) => onChange(e.target.value)} className="admin-form-input" />
  </div>
);

export default TextField;
