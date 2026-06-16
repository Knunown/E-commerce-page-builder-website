
import React from "react";

function ButtonBlock({ props }) {
  const { label, url } = props.content || {};
  const style = props.style || {};
  
  // Tách backgroundColor ra để không áp dụng vào div bao ngoài
  const { backgroundColor, ...wrapperStyle } = style;
  
  return (
    <div style={{ 
      ...wrapperStyle, 
      display: style.textAlign === 'center' ? 'flex' : 'block', 
      justifyContent: style.textAlign === 'center' ? 'center' : 'flex-start' 
    }}>
      <a 
        href={url} 
        style={{
          display: "inline-block",
          padding: `${style.paddingTop || "10px"} ${style.paddingRight || "20px"} ${style.paddingBottom || "10px"} ${style.paddingLeft || "20px"}`,
          backgroundColor: backgroundColor || "#0070f3",
          color: style.color || "#ffffff",
          fontSize: style.fontSize,
          borderRadius: style.borderRadius || "4px",
          textDecoration: "none",
          fontWeight: "600",
          transition: "opacity 0.2s"
        }}
        onMouseOver={(e) => (e.target.style.opacity = "0.8")}
        onMouseOut={(e) => (e.target.style.opacity = "1")}
      >
        {label}
      </a>
    </div>
  );
}

export default ButtonBlock;
