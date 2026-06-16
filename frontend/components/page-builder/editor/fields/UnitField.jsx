
import React from "react";
import UnitInput from "./UnitInput";
import { styleLabel } from "../../styles";

const UnitField = ({ label, value, onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <UnitInput label={label} value={value} onChange={onChange} />
  </div>
);

export default UnitField;
