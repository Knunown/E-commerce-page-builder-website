
import React from "react";
import { styleLabel } from "../../styles";

const SelectField = ({ label, value, onChange, options }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={styleLabel}>{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)} className="admin-form-input">
      {options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

export default SelectField;
