
import React from "react";
import BlockRenderer from "./BlockRenderer";

function LayoutBlock({ block, products }) {
  const { layout, columnStyles = [] } = block.props.settings || {};
  const style = block.props.style || {};
  
  return (
    <section style={{ display: "flex", gap: "20px", flexWrap: "wrap", ...style }}>
      {block.columns.map((col, i) => {
        const colStyle = columnStyles[i] || {};
        const colLayoutValue = layout?.[i] || 1;
        
        // Xác định class CSS cho các layout đặc biệt (5-col, 6-col)
        let columnClass = "";
        if (block.columns.length === 5) columnClass = "grid-5-col";
        if (block.columns.length === 6) columnClass = "grid-6-col";

        return (
          <div key={i} className={columnClass} style={{ 
            flex: colLayoutValue, 
            minWidth: 0,
            maxWidth: block.columns.length > 1 ? `${(100 / block.columns.length).toFixed(2)}%` : "100%",
            backgroundColor: colStyle.backgroundColor,
            paddingTop: colStyle.paddingTop,
            paddingRight: colStyle.paddingRight,
            paddingBottom: colStyle.paddingBottom,
            paddingLeft: colStyle.paddingLeft,
            marginTop: colStyle.marginTop,
            marginRight: colStyle.marginRight,
            marginBottom: colStyle.marginBottom,
            marginLeft: colStyle.marginLeft,
            borderRadius: colStyle.borderRadius,
            width: colStyle.width,
            height: colStyle.height,
            overflow: "hidden"
          }}>
            {col.map(childBlock => (
              <BlockRenderer key={childBlock.id} block={childBlock} products={products} />
            ))}
          </div>
        );
      })}
    </section>
  );
}

export default LayoutBlock;
