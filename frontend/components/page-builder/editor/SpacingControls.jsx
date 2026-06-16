
import React from "react";
import UnitInput from "./fields/UnitInput";
import { styleLabel } from "../styles";

const SpacingControls = ({ block, updateBlock }) => {
  const getVal = (key) => block.props.style?.[key] || "0px";
  const update = (key, val) => updateBlock(key, val);

  return (
    <div style={{ borderTop: "1px solid #eee", marginTop: 12, paddingTop: 12 }}>
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, color: "#666" }}>Spacing (Margin & Padding)</div>
      <div style={{ marginBottom: 16 }}>
        <label style={{ ...styleLabel, fontWeight: 700 }}>Margin</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
          <UnitInput label="Top" value={getVal("marginTop")} onChange={(val) => update("marginTop", val)} />
          <UnitInput label="Right" value={getVal("marginRight")} onChange={(val) => update("marginRight", val)} />
          <UnitInput label="Bottom" value={getVal("marginBottom")} onChange={(val) => update("marginBottom", val)} />
          <UnitInput label="Left" value={getVal("marginLeft")} onChange={(val) => update("marginLeft", val)} />
        </div>
      </div>
      <div>
        <label style={{ ...styleLabel, fontWeight: 700 }}>Padding</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
          <UnitInput label="Top" value={getVal("paddingTop")} onChange={(val) => update("paddingTop", val)} />
          <UnitInput label="Right" value={getVal("paddingRight")} onChange={(val) => update("paddingRight", val)} />
          <UnitInput label="Bottom" value={getVal("paddingBottom")} onChange={(val) => update("paddingBottom", val)} />
          <UnitInput label="Left" value={getVal("paddingLeft")} onChange={(val) => update("paddingLeft", val)} />
        </div>
      </div>
    </div>
  );
};

export default SpacingControls;
