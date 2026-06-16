
import React from "react";

function TextBlock({ props }) {
  const { text, tag: Tag = "div" } = props.content || {};
  const style = props.style || {};
  
  // Mặc định font-family cho đồ chơi nếu không có
  const finalStyle = {
    lineHeight: 1.6,
    ...style
  };

  return (
    <Tag 
      className="ql-editor" 
      style={{ ...finalStyle, padding: 0 }}
      dangerouslySetInnerHTML={{ __html: text || "" }} 
    />
  );
}

export default TextBlock;
