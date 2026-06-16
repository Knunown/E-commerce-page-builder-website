
import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { fetchJSON } from "../../lib/api";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { toast } from "react-hot-toast";
import {
  componentTemplates,
  layoutTemplates,
  blockSchemas
} from "./constants";
import { getBlockByPath, createBlock, getDragStyle } from "./utils";
import Portal from "./editor/Portal";
import BlockEditModal from "./editor/BlockEditModal";
import {
  btnStyle,
  saveBtnStyle,
  labelStyle,
  sectionTitleStyle,
  blockHeaderStyle,
  dragHandleStyle,
  blockTypeStyle,
  removeBtnStyle,
  editBtnStyle
} from "./styles";
import { createId } from "./constants";

export default function PageBuilder() {
  const router = useRouter();
  const { edit: editSlug } = router.query;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [pageId, setPageId] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [editingPath, setEditingPath] = useState(null);
  const [isDraggingGlobal, setIsDraggingGlobal] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (editSlug) {
      const loadPage = async () => {
        try {
          const page = await fetchJSON(`/api/pages/admin/${editSlug}`);
          setTitle(page.title);
          setSlug(page.slug);
          setPageId(page._id);
          setBlocks(page.blocks || []);
          setPublished(page.published ?? true);
        } catch (error) {
          console.error("Lỗi tải trang:", error);
          toast.error("Không thể tải dữ liệu trang.");
        }
      };
      loadPage();
    }
  }, [editSlug]);

  const removeColumn = (layoutIndex, colIndex) => {
    const newBlocks = JSON.parse(JSON.stringify(blocks));
    const layout = newBlocks[layoutIndex];
    if (layout && layout.columns.length > 1) {
      layout.columns.splice(colIndex, 1);
      layout.props.settings.columnStyles.splice(colIndex, 1);
      layout.props.settings.layout.splice(colIndex, 1);
      
      // Cân bằng lại tỉ lệ các cột còn lại
      const total = layout.props.settings.layout.reduce((a, b) => a + b, 0);
      layout.props.settings.layout = layout.props.settings.layout.map(v => v / total);
      
      setBlocks(newBlocks);
      if (editingPath && editingPath[0] === layoutIndex && editingPath[1] === colIndex) {
        setEditingPath(null);
      }
    } else {
      toast.error("Một layout phải có ít nhất một cột!");
    }
  };

  const addComponentToColumn = (template, path) => {
    const newComponent = createBlock(template);
    const newBlocks = JSON.parse(JSON.stringify(blocks));
    const [blockIndex, colIndex] = path;
    const targetColumn = newBlocks[blockIndex]?.columns?.[colIndex];
    if (targetColumn) {
      targetColumn.push(newComponent);
      setBlocks(newBlocks);
    }
  };

  const updateBlockNestedProp = (path, group, key, value) => {
    setBlocks(prev => {
      const newBlocks = JSON.parse(JSON.stringify(prev));
      let targetBlock = null;

      if (path.length === 1) {
        targetBlock = newBlocks[path[0]];
      } else if (path.length === 2) {
        const layoutIndex = path[0];
        const colIndex = path[1];
        if (newBlocks[layoutIndex]?.props?.settings?.columnStyles?.[colIndex]) {
          newBlocks[layoutIndex].props.settings.columnStyles[colIndex][key] = value;
          return newBlocks;
        }
      } else if (path.length === 3) {
        const [blockIndex, colIndex, compIndex] = path;
        targetBlock = newBlocks[blockIndex]?.columns?.[colIndex]?.[compIndex];
      }

      if (targetBlock) {
        if (!targetBlock.props[group]) targetBlock.props[group] = {};
        targetBlock.props[group][key] = value;
      }
      return newBlocks;
    });
  };

  const onDragStart = () => {
    setIsDraggingGlobal(true);
  };

  const onDragEnd = (result) => {
    const { source, destination, type } = result;
    setIsDraggingGlobal(false);
    if (!destination) return;

    const newBlocks = JSON.parse(JSON.stringify(blocks));

    if (type === "LAYOUT") {
      const [reorderedItem] = newBlocks.splice(source.index, 1);
      newBlocks.splice(destination.index, 0, reorderedItem);
      setBlocks(newBlocks);
      return;
    }

    if (type === "COMPONENT") {
      const sourcePath = source.droppableId.split("-").slice(1).map(Number);
      const destPath = destination.droppableId.split("-").slice(1).map(Number);
      const [sourceBlockIndex, sourceColIndex] = sourcePath;
      const [destBlockIndex, destColIndex] = destPath;
      const sourceColumn = newBlocks[sourceBlockIndex]?.columns?.[sourceColIndex];
      const destColumn = newBlocks[destBlockIndex]?.columns?.[destColIndex];

      if (sourceColumn && destColumn) {
        const [movedItem] = sourceColumn.splice(source.index, 1);
        destColumn.splice(destination.index, 0, movedItem);
        setBlocks(newBlocks);
      }
    }
  };

  const removeBlock = (path) => {
    setBlocks(prev => {
      const newBlocks = JSON.parse(JSON.stringify(prev));
      if (path.length === 1) {
        newBlocks.splice(path[0], 1);
      } else if (path.length === 3) {
        const [blockIndex, colIndex, compIndex] = path;
        newBlocks[blockIndex]?.columns?.[colIndex]?.splice(compIndex, 1);
      }
      return newBlocks;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      await fetchJSON("/api/pages", {
        method: "POST",
        body: JSON.stringify({ 
          id: pageId, 
          title, 
          slug, 
          blocks, 
          published,
          oldSlug: editSlug
        })
      });
      toast.success("Đã lưu trang thành công!");
       if (!editSlug || slug !== editSlug) {
          setTimeout(() => router.push(`/admin/page-builder?edit=${slug}`), 1500);
        }
    } catch (e) {
      toast.error(e.message || "Có lỗi xảy ra khi lưu trang");
    } finally {
      setSaving(false);
    }
  };

  const renderComponentBlock = (blk, index, path) => {
    const previewStyle = blk.type === 'text' ? {
      color: blk.props.style?.color,
      fontSize: '13px',
      fontWeight: blk.props.style?.fontWeight,
      textAlign: blk.props.style?.textAlign,
      textTransform: blk.props.style?.textTransform,
      fontFamily: blk.props.style?.fontFamily,
      fontStyle: "italic",
      opacity: 0.8
    } : { fontSize: 13, color: "var(--text-secondary)", fontStyle: "italic" };

    return (
      <Draggable key={blk.id} draggableId={blk.id} index={index}>
        {(provided, snapshot) => {
          const content = (
            <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} style={getDragStyle(provided.draggableProps.style, snapshot)}>
              <div style={blockHeaderStyle}>
                <div style={blockTypeStyle}>{blk.type} {blk.props.content?.tag && `(${blk.props.content.tag})`}</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setEditingPath(path)} style={editBtnStyle} title="Settings">⚙️</button>
                  <button onClick={() => removeBlock(path)} style={removeBtnStyle} title="Remove">🗑️</button>
                </div>
              </div>
              <div style={previewStyle}>
                {blk.type === 'text' ? (
                  (() => {
                    const stripped = (blk.props.content?.text || "").replace(/<[^>]*>?/gm, '');
                    return stripped.substring(0, 60) + (stripped.length > 60 ? '...' : '');
                  })()
                ) : blk.type}
              </div>
            </div>
          );
          return snapshot.isDragging ? <Portal>{content}</Portal> : content;
        }}
      </Draggable>
    );
  };

  const renderLayoutBlock = (blk, index, path) => {
    const layout = blk.props.settings?.layout || [1];
    const columnStyles = blk.props.settings?.columnStyles || [];
    
    return (
      <Draggable key={blk.id} draggableId={blk.id} index={index}>
        {(provided, snapshot) => {
          const content = (
            <div ref={provided.innerRef} {...provided.draggableProps} style={getDragStyle(provided.draggableProps.style, snapshot, true)}>
              <div style={blockHeaderStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div {...provided.dragHandleProps} style={dragHandleStyle}>⠿</div>
                  <div style={blockTypeStyle}>Layout ({layout.length} columns)</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setEditingPath(path)} style={editBtnStyle} title="Settings">⚙️</button>
                  <button onClick={() => removeBlock(path)} style={removeBtnStyle} title="Remove Layout">🗑️</button>
                </div>
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
                {blk.columns.map((col, colIndex) => {
                  const colStyle = columnStyles[colIndex] || {};
                  return (
                    <Droppable key={colIndex} droppableId={`col-${path[0]}-${colIndex}`} type="COMPONENT">
                      {(provided, snapshot) => (
                        <div ref={provided.innerRef} {...provided.droppableProps} style={{
                           flex: layout[colIndex] || 1,
                           background: snapshot.isDraggingOver ? "rgba(5, 150, 105, 0.1)" : (colStyle.backgroundColor || "rgba(255,255,255,0.03)"),
                           border: snapshot.isDraggingOver ? "1px dashed var(--emerald-light)" : (colStyle.border || "1px dashed var(--glass-border)"),
                           paddingTop: colStyle.paddingTop || "45px",
                           paddingRight: colStyle.paddingRight || "16px",
                           paddingBottom: colStyle.paddingBottom || "16px",
                           paddingLeft: colStyle.paddingLeft || "16px",
                           marginTop: colStyle.marginTop || "0px",
                           marginRight: colStyle.marginRight || "0px",
                           marginBottom: colStyle.marginBottom || "0px",
                           marginLeft: colStyle.marginLeft || "0px",
                           borderRadius: colStyle.borderRadius || "12px", 
                           width: colStyle.width || "auto",
                           height: colStyle.height || "auto",
                           minHeight: 100, 
                           transition: "all 0.2s ease",
                           position: "relative"
                         }}>
                          <div style={{ position: "absolute", top: 8, right: 8, display: "flex", gap: 4, zIndex: 10 }}>
                            <button 
                              onClick={() => setEditingPath([index, colIndex])} 
                              style={{ ...editBtnStyle, width: 24, height: 24, fontSize: 12 }} 
                              title="Column Settings"
                            >⚙️</button>
                            <button 
                              onClick={() => removeColumn(index, colIndex)} 
                              style={{ ...removeBtnStyle, width: 24, height: 24, fontSize: 12 }} 
                              title="Remove Column"
                            >🗑️</button>
                          </div>
                          
                          {col.map((comp, compIndex) => renderComponentBlock(comp, compIndex, [index, colIndex, compIndex]))}
                          {provided.placeholder}
                          <div style={{ marginTop: 20, borderTop: "1px dashed var(--glass-border)", paddingTop: 12 }}>
                            <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 10, color: "var(--text-muted)", textTransform: "uppercase" }}>Thêm Component</div>
                            <select 
                              className="admin-form-input" 
                              style={{ fontSize: 12, padding: "8px 12px", background: "var(--glass-bg)", color: "var(--text-primary)", cursor: "pointer" }}
                              value=""
                              onChange={(e) => {
                                if (e.target.value) {
                                  addComponentToColumn(componentTemplates[e.target.value], [path[0], colIndex]);
                                }
                              }}
                            >
                              <option value="" disabled>Thêm components</option>
                              <option value="text">📝 Văn bản (Text)</option>
                              <option value="image">🖼️ Hình ảnh (Image)</option>
                              <option value="productGrid">🛍️ Lưới sản phẩm (Product Grid)</option>
                              <option value="button">🔘 Nút bấm (Button)</option>
                              <option value="link">🔗 Liên kết (Link)</option>
                              <option value="video">🎥 Video</option>
                              <option value="hero">⚡ Hero Section</option>
                              <option value="bannerSlider">🎞️ Banner Slider</option>
                              <option value="productSlider">🎠 Product Slider</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </Droppable>
                  );
                })}
              </div>
            </div>
          );
          return snapshot.isDragging ? <Portal>{content}</Portal> : content;
        }}
      </Draggable>
    );
  };

  const renderBlock = (blk, index, path = []) => {
    return blk.type === "layout" ? renderLayoutBlock(blk, index, path) : renderComponentBlock(blk, index, path);
  };

  const editingBlock = getBlockByPath(blocks, editingPath);
  const schema = editingBlock ? blockSchemas[editingBlock.type] : null;

  return (
    <div style={{ margin: "0 auto", padding: 24, fontFamily: "inherit" }}>
      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 24, alignItems: "start" }}>
        <div style={{ background: "rgba(255,255,255,0.05)", padding: 24, borderRadius: 20, border: "1px solid var(--glass-border)", backdropFilter: "blur(20px)", position: "sticky", top: 24 }}>
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle}>Tiêu đề trang</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="admin-form-input" placeholder="Tiêu đề trang..." />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>Đường dẫn (Slug)</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} className="admin-form-input" placeholder="duong-dan-trang" />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ ...labelStyle, display: "flex", alignItems: "center", gap: 10, cursor: "pointer", color: "var(--text-secondary)" }}>
              <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} style={{ width: 18, height: 18 }} />
              Xuất bản trang ngay
            </label>
          </div>
          <div style={{ borderTop: "1px solid var(--glass-border)", paddingTop: 20, marginBottom: 24 }}>
            <div style={sectionTitleStyle}>Thêm Layout Block</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {Object.keys(layoutTemplates).map(k => (
                <button key={k} onClick={() => setBlocks(prev => [...prev, createBlock(layoutTemplates[k])])} style={btnStyle}>{k}</button>
              ))}
            </div>
          </div>
          <div style={{ borderTop: "1px solid var(--glass-border)", paddingTop: 20 }}>
            <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
              <button onClick={save} disabled={saving || !title || !slug} className="card-btn active" style={{ ...saveBtnStyle, opacity: (saving || !title || !slug) ? 0.6 : 1, flex: 1, padding: 14 }}>
                {saving ? "Đang lưu..." : (editSlug ? "Cập nhật" : "Lưu & Xuất bản")}
              </button>
              {editSlug && (
                <button 
                  onClick={() => window.open(`/pages/${slug}`, "_blank")} 
                  className="card-btn" 
                  style={{ 
                    background: "rgba(255,255,255,0.1)", 
                    border: "1px solid var(--glass-border)", 
                    color: "white", 
                    padding: "0 20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14,
                    fontWeight: 600
                  }}
                  title="Xem trang thực tế"
                >
                  {published ? "Xem" : "Xem trước"}
                </button>
              )}
            </div>
          </div>
        </div>
        <div>
          <div style={sectionTitleStyle}>Bố cục trang</div>
          {blocks.length === 0 && (
            <div style={{ background: "rgba(255,255,255,0.03)", border: "2px dashed var(--glass-border)", padding: 60, textAlign: "center", borderRadius: 20, color: "var(--text-muted)" }}>
              Chưa có nội dung. Hãy bắt đầu bằng cách thêm một Layout Block từ bảng bên trái.
            </div>
          )}
          {isMounted && (
            <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
              <Droppable droppableId="toplevel-blocks" type="LAYOUT">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef}>
                    {blocks.map((blk, i) => renderBlock(blk, i, [i]))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          )}
        </div>
      </div>
      <BlockEditModal 
        editingBlock={editingBlock} 
        schema={schema} 
        editingPath={editingPath} 
        updateBlockNestedProp={updateBlockNestedProp} 
        setEditingPath={setEditingPath} 
        isDraggingGlobal={isDraggingGlobal} 
      />
    </div>
  );
}
