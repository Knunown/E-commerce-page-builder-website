
import { createId } from "./constants";

export function getBlockByPath(blocks, path) {
  if (!path) return null;
  let target = blocks;
  for (let i = 0; i < path.length; i++) {
    const index = path[i];
    if (i % 2 === 1) { // Column index
      if (i === path.length - 1) {
        // Trả về một "pseudo-block" cho column để editor có thể hiểu
        const layoutBlock = target;
        return {
          type: "column",
          props: {
            style: layoutBlock.props.settings.columnStyles[index] || {},
            content: {},
            settings: {}
          }
        };
      }
      target = target.columns[index];
    } else { // Block index
      target = target[index];
    }
  }
  return target;
}

export function createBlock(template) {
  const block = structuredClone(template);
  block.id = createId();
  if (block.columns) {
    block.columns = block.columns.map(col => col.map(child => createBlock(child)));
  }
  return block;
}

export function getDragStyle(style, snapshot, isLayout = false) {
  if (!snapshot.isDragging) return { 
    ...style, 
    transition: "all 0.2s ease", 
    backdropFilter: "blur(10px)", 
    background: "var(--glass-bg)", 
    border: "1px solid var(--glass-border)", 
    padding: isLayout ? 24 : 20, 
    borderRadius: 16, 
    marginBottom: 20 
  };
  return { 
    ...style, 
    position: "fixed", 
    zIndex: 9999, 
    background: "var(--glass-hover)", 
    boxShadow: "0 20px 60px rgba(0,0,0,0.5)", 
    border: "1px solid var(--emerald-light)", 
    padding: isLayout ? 24 : 20, 
    borderRadius: 16, 
    pointerEvents: "none", 
    cursor: "grabbing", 
    left: style.left, 
    top: style.top 
  };
}
