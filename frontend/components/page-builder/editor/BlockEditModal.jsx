
import React from "react";
import Portal from "./Portal";
import SpacingControls from "./SpacingControls";
import { fieldRenderers } from "./fields";
import {
  modalOverlayStyle,
  modalContentStyle,
  saveBtnStyle,
  sectionTitleStyle
} from "../styles";

const BlockEditModal = ({ 
  editingBlock, 
  schema, 
  editingPath, 
  updateBlockNestedProp, 
  setEditingPath, 
  isDraggingGlobal 
}) => {
  if (!editingBlock || !schema) return null;

  const renderField = (field) => {
    const { name, label, type, options, group = "content" } = field;
    const value = editingBlock.props[group]?.[name];
    const onChange = (val) => updateBlockNestedProp(editingPath, group, name, val);
    const Renderer = fieldRenderers[type];
    return Renderer ? <Renderer key={name} label={label} value={value} onChange={onChange} options={options} /> : null;
  };

  return (
    <Portal>
      <div style={{ ...modalOverlayStyle, backdropFilter: isDraggingGlobal ? "none" : "blur(5px)" }}>
        <div style={modalContentStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px solid var(--glass-border)", paddingBottom: 15 }}>
            <h2 style={{ margin: 0, fontSize: 20, color: "var(--text-primary)" }}>Edit {schema.title}</h2>
            <button onClick={() => setEditingPath(null)} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
          </div>
          <div style={{ maxHeight: "70vh", overflowY: "auto", paddingRight: 10 }}>
            {schema.sections.map(section => (
              <div key={section.id} style={{ marginBottom: 24, borderBottom: section.id !== "style" ? "1px solid var(--glass-border)" : "none", paddingBottom: 20 }}>
                <div style={sectionTitleStyle}>{section.label}</div>
                <div style={{ display: section.id === "style" ? "grid" : "block", gridTemplateColumns: section.id === "style" ? "1fr 1fr" : "none", gap: 16 }}>
                  {section.fields.map(field => renderField(field))}
                </div>
              </div>
            ))}
            <div style={{ borderTop: "1px solid var(--glass-border)", paddingTop: 20 }}>
              <SpacingControls 
                block={editingBlock} 
                updateBlock={(key, val) => updateBlockNestedProp(editingPath, "style", key, val)} 
              />
            </div>
          </div>
          <div style={{ marginTop: 25, textAlign: "right" }}>
            <button onClick={() => setEditingPath(null)} style={{ ...saveBtnStyle, width: "auto", padding: "10px 30px" }}>Done</button>
          </div>
        </div>
      </div>
    </Portal>
  );
};

export default BlockEditModal;
