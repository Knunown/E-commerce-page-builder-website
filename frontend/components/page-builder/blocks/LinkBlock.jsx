
import React from "react";

function LinkBlock({ props }) {
  const { text, url } = props.content || {};
  const style = props.style || {};
  
  return (
    <a href={url || "#"} style={{ display: "inline-block", ...style }}>
      {text || ""}
    </a>
  );
}

export default LinkBlock;
