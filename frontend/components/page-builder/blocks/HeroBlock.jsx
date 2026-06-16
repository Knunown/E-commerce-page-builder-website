
import React from "react";

function HeroBlock({ props }) {
  const { headline, subheadline } = props.content || {};
  const style = props.style || {};
  
  return (
    <section style={{ 
      background: style.backgroundColor || "#eee", 
      textAlign: "center", 
      padding: "60px 20px",
      ...style 
    }}>
      <h1 style={{ fontSize: "2.5rem", marginBottom: "16px" }}>{headline || "Headline"}</h1>
      <p style={{ fontSize: "1.2rem" }}>{subheadline || ""}</p>
    </section>
  );
}

export default HeroBlock;
