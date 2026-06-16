
import React from "react";

function ImageBlock({ props }) {
  const { url, alt, link } = props.content || {};
  const style = props.style || {};
  
  if (!url) return null;

  const imageElement = (
    <img 
      src={url} 
      alt={alt || "page content"} 
      style={{ 
        width: style.width || "100%", 
        height: style.height || "auto", 
        objectFit: style.objectFit || "cover",
        borderRadius: style.borderRadius || "0px",
        display: "block",
        cursor: link ? "pointer" : "default",
        transition: "opacity 0.2s ease"
      }} 
      onMouseOver={(e) => link && (e.target.style.opacity = "0.8")}
      onMouseOut={(e) => link && (e.target.style.opacity = "1")}
    />
  );

  return (
    <div style={{ ...style, width: "100%", height: "auto" }}>
      {link ? (
        <a href={link} target={link.startsWith('http') ? "_blank" : "_self"} rel="noopener noreferrer">
          {imageElement}
        </a>
      ) : (
        imageElement
      )}
    </div>
  );
}

export default ImageBlock;
