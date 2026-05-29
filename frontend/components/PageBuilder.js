import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom";
import { useRouter } from "next/router";
import { fetchJSON } from "../lib/api";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { toast } from "react-hot-toast";
import dynamic from 'next/dynamic';

// Cấu hình Quill sử dụng inline style thay vì class để tương thích tốt hơn với frontend
if (typeof window !== 'undefined') {
  const Quill = require('react-quill').Quill;
  if (Quill) {
    const AlignStyle = Quill.import('attributors/style/align');
    const SizeStyle = Quill.import('attributors/style/size');
    const ColorStyle = Quill.import('attributors/style/color');
    const BackgroundStyle = Quill.import('attributors/style/background');
    const FontStyle = Quill.import('attributors/style/font');
    
    // Định nghĩa danh sách Font chữ và Cỡ chữ tùy chỉnh
    const fontWhitelist = [
      "Quicksand", "Nunito", "Outfit", "Space Mono", "Arial", "Georgia", 
      "Verdana", "Times New Roman", "Roboto", "Open Sans", "Montserrat", 
      "Playfair Display", "Dancing Script", "Pacifico", "Oswald", "Lora"
    ];
    const sizeWhitelist = [
      "12px", "14px", "16px", "18px", "20px", "24px", "28px", "32px", "36px", "42px", "48px", "54px", "64px", "72px"
    ];

    FontStyle.whitelist = fontWhitelist;
    SizeStyle.whitelist = sizeWhitelist;

    Quill.register(AlignStyle, true);
    Quill.register(SizeStyle, true);
    Quill.register(ColorStyle, true);
    Quill.register(BackgroundStyle, true);
    Quill.register(FontStyle, true);
  }
}

const ReactQuill = dynamic(() => import('react-quill'), { 
  ssr: false,
  loading: () => <div style={{ height: '200px', background: 'var(--glass-bg)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>Đang tải trình soạn thảo...</div>
});
import 'react-quill/dist/quill.snow.css';

// --- Portal helper for DND ---
const Portal = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  
  if (!mounted) return children;
  return ReactDOM.createPortal(children, document.body);
};

// --- Constants for Block Templates ---
const createId = () => `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const componentTemplates = {
  text: { 
    type: "text", 
    props: { 
      content: { text: "<p>Nhập nội dung của bạn ở đây...</p>", tag: "div" }, 
      style: { 
        backgroundColor: "transparent",
        marginTop: "0px", 
        marginBottom: "0px", 
        marginLeft: "0px", 
        marginRight: "0px", 
        paddingTop: "10px", 
        paddingBottom: "10px", 
        paddingLeft: "10px", 
        paddingRight: "10px" 
      },
      settings: {}
    } 
  },
  image: { 
    type: "image", 
    props: { 
      content: { url: "https://via.placeholder.com/600x400?text=Toy+Image", alt: "Product Image", link: "" }, 
      style: { 
        width: "100%", 
        height: "auto", 
        objectFit: "cover", 
        borderRadius: "12px",
        backgroundColor: "transparent",
        marginTop: "10px", 
        marginBottom: "10px", 
        marginLeft: "0px", 
        marginRight: "0px", 
        paddingTop: "0px", 
        paddingBottom: "0px", 
        paddingLeft: "0px", 
        paddingRight: "0px" 
      },
      settings: {}
    } 
  },
  productGrid: { 
    type: "productGrid", 
    props: { 
      content: { title: "Featured", limit: 4, type: "all", category: "" }, 
      style: { backgroundColor: "transparent", marginTop: "20px", marginBottom: "20px", marginLeft: "0px", marginRight: "0px", paddingTop: "0px", paddingBottom: "0px", paddingLeft: "0px", paddingRight: "0px" },
      settings: {}
    } 
  },
  button: { 
    type: "button", 
    props: { 
      content: { label: "Click Me", url: "#" }, 
      style: { marginTop: "10px", marginBottom: "10px", marginLeft: "0px", marginRight: "0px", paddingTop: "10px", paddingBottom: "10px", paddingLeft: "20px", paddingRight: "20px", borderRadius: "4px", backgroundColor: "#0070f3", color: "#ffffff", fontSize: "16px", textAlign: "center" },
      settings: { variant: "primary" }
    } 
  },
  link: { 
    type: "link", 
    props: { 
      content: { label: "Link text", url: "#" }, 
      style: { 
        fontSize: "16px", 
        color: "#6366f1", 
        backgroundColor: "transparent",
        fontFamily: "Arial",
        fontWeight: "normal",
        textAlign: "left",
        textTransform: "none",
        lineHeight: "1.5",
        letterSpacing: "0px",
        textDecoration: "none",
        marginTop: "0px", 
        marginBottom: "0px", 
        marginLeft: "0px", 
        marginRight: "0px", 
        paddingTop: "5px", 
        paddingBottom: "5px", 
        paddingLeft: "5px", 
        paddingRight: "5px" 
      },
      settings: {}
    } 
  },
  video: { 
    type: "video", 
    props: { 
      content: { url: "", platform: "youtube" }, 
      style: { backgroundColor: "transparent", width: "100%", aspectRatio: "16/9", marginTop: "20px", marginBottom: "20px", marginLeft: "0px", marginRight: "0px", paddingTop: "0px", paddingBottom: "0px", paddingLeft: "0px", paddingRight: "0px" },
      settings: {}
    } 
  },
  hero: {
    type: "hero",
    props: {
      content: { headline: "Your Headline", subheadline: "Your Subheadline" },
      style: { backgroundColor: "#eeeeee", textAlign: "center", paddingTop: "40px", paddingBottom: "40px", marginTop: "0px", marginBottom: "0px" },
      settings: {}
    }
  },
  bannerSlider: {
    type: "bannerSlider",
    props: {
      content: { 
        slides: [
          { imageUrl: "https://via.placeholder.com/1200x500?text=Banner+1", link: "#" },
          { imageUrl: "https://via.placeholder.com/1200x500?text=Banner+2", link: "#" }
        ],
        autoplay: true,
        delay: 3000
      },
      style: { marginTop: "0px", marginBottom: "0px" },
      settings: {}
    }
  },
  productSlider: {
    type: "productSlider",
    props: {
      content: { 
        title: "Sản phẩm chọn lọc",
        productIds: [],
        autoplay: false,
        delay: 3000
      },
      style: { marginTop: "20px", marginBottom: "20px", backgroundColor: "transparent" },
      settings: {}
    }
  }
};

const layoutTemplates = {
  "1-col": { 
    type: "layout", 
    props: { 
      style: { backgroundColor: "transparent", marginTop: "0px", marginBottom: "0px", marginLeft: "0px", marginRight: "0px", paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px" }, 
      settings: { 
        layout: [1],
        columnStyles: [{ backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" }]
      } 
    }, 
    columns: [[]] 
  },
  "2-col": { 
    type: "layout", 
    props: { 
      style: { backgroundColor: "transparent", marginTop: "0px", marginBottom: "0px", marginLeft: "0px", marginRight: "0px", paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px" }, 
      settings: { 
        layout: [0.5, 0.5],
        columnStyles: [
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" }
        ]
      } 
    }, 
    columns: [[], []] 
  },
  "3-col": { 
    type: "layout", 
    props: { 
      style: { backgroundColor: "transparent", marginTop: "0px", marginBottom: "0px", marginLeft: "0px", marginRight: "0px", paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px" }, 
      settings: { 
        layout: [1, 1, 1],
        columnStyles: [
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" }
        ]
      } 
    }, 
    columns: [[], [], []] 
  },
  "4-col": { 
    type: "layout", 
    props: { 
      style: { backgroundColor: "transparent", marginTop: "0px", marginBottom: "0px", marginLeft: "0px", marginRight: "0px", paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px" }, 
      settings: { 
        layout: [0.25, 0.25, 0.25, 0.25],
        columnStyles: [
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" }
        ]
      } 
    }, 
    columns: [[], [], [], []] 
  },
  "5-col": { 
    type: "layout", 
    props: { 
      style: { backgroundColor: "transparent", marginTop: "0px", marginBottom: "0px", marginLeft: "0px", marginRight: "0px", paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px" }, 
      settings: { 
        layout: [0.2, 0.2, 0.2, 0.2, 0.2],
        columnStyles: [
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" }
        ]
      } 
    }, 
    columns: [[], [], [], [], []] 
  },
  "6-col": { 
    type: "layout", 
    props: { 
      style: { backgroundColor: "transparent", marginTop: "0px", marginBottom: "0px", marginLeft: "0px", marginRight: "0px", paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px" }, 
      settings: { 
        layout: [1, 1, 1, 1, 1, 1],
        columnStyles: [
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" }
        ]
      } 
    }, 
    columns: [[], [], [], [], [], []] 
  },
  "70-30": { 
    type: "layout", 
    props: { 
      style: { backgroundColor: "transparent", marginTop: "0px", marginBottom: "0px", marginLeft: "0px", marginRight: "0px", paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px" }, 
      settings: { 
        layout: [0.7, 0.3],
        columnStyles: [
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" },
          { backgroundColor: "transparent", padding: "16px", borderRadius: "12px", border: "1px dashed var(--glass-border)" }
        ]
      } 
    }, 
    columns: [[], []] 
  }
};

const blockSchemas = {
  text: {
    title: "Text Component",
    sections: [
      {
        id: "content",
        label: "Content",
        fields: [
          { name: "tag", label: "Text Type (Tag)", type: "select", options: ["p", "h1", "h2", "h3", "h4", "h5", "h6", "span", "div"], group: "content" },
          { name: "text", label: "Content Text", type: "richText", group: "content" }
        ]
      },
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" }
        ]
      }
    ]
  },
  image: {
    title: "Image Component",
    sections: [
      {
        id: "content",
        label: "Content",
        fields: [
          { name: "url", label: "Image URL", type: "text", group: "content" },
          { name: "alt", label: "Alt Text", type: "text", group: "content" },
          { name: "link", label: "Redirect Link (Optional)", type: "text", group: "content" }
        ]
      },
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" },
          { name: "width", label: "Width", type: "unit", group: "style" },
          { name: "height", label: "Height", type: "unit", group: "style" },
          { name: "objectFit", label: "Object Fit", type: "select", options: ["cover", "contain", "fill", "none", "scale-down"], group: "style" },
          { name: "borderRadius", label: "Corner Radius", type: "unit", group: "style" }
        ]
      }
    ]
  },
  productGrid: {
    title: "Product Grid",
    sections: [
      {
        id: "content",
        label: "Content",
        fields: [
          { name: "title", label: "Grid Title", type: "text", group: "content" },
          { name: "productIds", label: "Chọn tối đa 8 sản phẩm", type: "productSelection", group: "content" }
        ]
      },
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" }
        ]
      }
    ]
  },
  button: {
    title: "Button Component",
    sections: [
      {
        id: "content",
        label: "Content",
        fields: [
          { name: "label", label: "Button Label", type: "text", group: "content" },
          { name: "url", label: "Button URL", type: "text", group: "content" }
        ]
      },
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" },
          { name: "color", label: "Text Color", type: "color", group: "style" },
          { name: "fontSize", label: "Font Size", type: "unit", group: "style" },
          { name: "borderRadius", label: "Border Radius", type: "unit", group: "style" }
        ]
      }
    ]
  },
  link: {
    title: "Link Component",
    sections: [
      {
        id: "content",
        label: "Content",
        fields: [
          { name: "text", label: "Link Text", type: "text", group: "content" },
          { name: "url", label: "Link URL", type: "text", group: "content" }
        ]
      },
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "color", label: "Text Color", type: "color", group: "style" },
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" },
          { name: "fontFamily", label: "Font Family", type: "select", options: [
            "Quicksand", "Nunito", "Outfit", "Space Mono", "Arial", "Georgia", 
            "Verdana", "Times New Roman", "Roboto", "Open Sans", "Montserrat", 
            "Playfair Display", "Dancing Script", "Pacifico", "Oswald", "Lora"
          ], group: "style" },
          { name: "fontSize", label: "Font Size", type: "unit", group: "style" },
          { name: "fontWeight", label: "Font Weight", type: "select", options: ["normal", "bold", "100", "200", "300", "400", "500", "600", "700", "800", "900"], group: "style" },
          { name: "textAlign", label: "Text Align", type: "select", options: ["left", "center", "right", "justify"], group: "style" },
          { name: "textTransform", label: "Text Transform", type: "select", options: ["none", "uppercase", "lowercase", "capitalize"], group: "style" },
          { name: "textDecoration", label: "Decoration", type: "select", options: ["none", "underline", "line-through"], group: "style" },
          { name: "lineHeight", label: "Line Height", type: "text", group: "style" },
          { name: "letterSpacing", label: "Letter Spacing", type: "unit", group: "style" }
        ]
      }
    ]
  },
  video: {
    title: "Video Component",
    sections: [
      {
        id: "content",
        label: "Content",
        fields: [
          { name: "url", label: "Video URL (YouTube/Vimeo)", type: "text", group: "content" },
          { name: "platform", label: "Platform", type: "select", options: ["youtube", "vimeo"], group: "content" }
        ]
      },
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" }
        ]
      }
    ]
  },
  hero: {
    title: "Hero Component",
    sections: [
      {
        id: "content",
        label: "Content",
        fields: [
          { name: "headline", label: "Headline", type: "text", group: "content" },
          { name: "subheadline", label: "Subheadline", type: "text", group: "content" }
        ]
      },
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" },
          { name: "fontFamily", label: "Font Family", type: "select", options: [
            "Quicksand", "Nunito", "Outfit", "Space Mono", "Arial", "Georgia", 
            "Verdana", "Times New Roman", "Roboto", "Open Sans", "Montserrat", 
            "Playfair Display", "Dancing Script", "Pacifico", "Oswald", "Lora"
          ], group: "style" },
          { name: "fontSize", label: "Font Size", type: "unit", group: "style" },
          { name: "textAlign", label: "Text Align", type: "select", options: ["left", "center", "right"], group: "style" }
        ]
      }
    ]
  },
  bannerSlider: {
    title: "Banner Slider",
    sections: [
      {
        id: "content",
        label: "Banners Configuration",
        fields: [
          { name: "slides", label: "Danh sách Slides", type: "slides", group: "content" },
          { name: "autoplay", label: "Tự động chạy", type: "select", options: ["true", "false"], group: "content" },
          { name: "delay", label: "Tốc độ chuyển (ms)", type: "number", group: "content" }
        ]
      },
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" },
          { name: "borderRadius", label: "Bo góc slider", type: "unit", group: "style" }
        ]
      }
    ]
  },
  productSlider: {
    title: "Product Slider (Tùy chọn)",
    sections: [
      {
        id: "content",
        label: "Cấu hình sản phẩm",
        fields: [
          { name: "title", label: "Tiêu đề slider", type: "text", group: "content" },
          { name: "productIds", label: "Chọn tối đa 8 sản phẩm", type: "productSelection", group: "content" },
          { name: "autoplay", label: "Tự động chạy", type: "select", options: ["true", "false"], group: "content" }
        ]
      },
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" }
        ]
      }
    ]
  },
  layout: {
    title: "Layout Block",
    sections: [
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" }
        ]
      }
    ]
  },
  column: {
    title: "Column Settings",
    sections: [
      {
        id: "style",
        label: "Appearance",
        fields: [
          { name: "backgroundColor", label: "Background Color", type: "color", group: "style" },
          { name: "width", label: "Width", type: "unit", group: "style" },
          { name: "height", label: "Height", type: "unit", group: "style" },
          { name: "borderRadius", label: "Corner Radius", type: "unit", group: "style" }
        ]
      }
    ]
  }
};

// --- Helper Components for UI ---

function UnitInput({ value, onChange, label }) {
  const match = (value || "").match(/^(\d+)(px|%|em|rem|pt|cm|vh|vw)$/);
  const num = match ? match[1] : (parseInt(value) || 0);
  const unit = match ? match[2] : (value?.includes("%") ? "%" : "px");

  return (
    <div>
      {label && <label style={styleLabel}>{label}</label>}
      <div style={{ display: "flex", gap: 4 }}>
        <input 
          type="number" 
          value={num} 
          onChange={(e) => onChange(`${e.target.value}${unit}`)} 
          className="admin-form-input"
          style={{ flex: 1 }} 
        />
        <select 
          value={unit} 
          onChange={(e) => onChange(`${num}${e.target.value}`)} 
          className="admin-form-input"
          style={{ width: "75px" }}
        >
          <option value="px">px</option>
          <option value="%">%</option>
          <option value="em">em</option>
          <option value="rem">rem</option>
          <option value="pt">pt</option>
          <option value="cm">cm</option>
          <option value="vh">vh</option>
          <option value="vw">vw</option>
        </select>
      </div>
    </div>
  );
}

// --- Field Components for Pro Pattern ---

const TextField = ({ label, value, onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={styleLabel}>{label}</label>
    <input type="text" value={value || ""} onChange={(e) => onChange(e.target.value)} className="admin-form-input" />
  </div>
);

const NumberField = ({ label, value, onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={styleLabel}>{label}</label>
    <input type="number" value={value || 0} onChange={(e) => onChange(Number(e.target.value))} className="admin-form-input" />
  </div>
);

const TextAreaField = ({ label, value, onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={styleLabel}>{label}</label>
    <textarea rows={6} value={value || ""} onChange={(e) => onChange(e.target.value)} className="admin-form-input" />
  </div>
);

const RichTextField = ({ label, value, onChange }) => {
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      [{ 'font': [
        "Quicksand", "Nunito", "Outfit", "Space Mono", "Arial", "Georgia", 
        "Verdana", "Times New Roman", "Roboto", "Open Sans", "Montserrat", 
        "Playfair Display", "Dancing Script", "Pacifico", "Oswald", "Lora"
      ] }],
      [{ 'size': [
        "12px", "14px", "16px", "18px", "20px", "24px", "28px", "32px", "36px", "42px", "48px", "54px", "64px", "72px"
      ] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'align': [] }],
      ['link', 'clean']
    ],
  };

  return (
    <div style={{ marginBottom: 12 }} className="quill-dark">
      <label style={styleLabel}>{label}</label>
      <div style={{ background: "white", borderRadius: "8px", overflow: "hidden", color: "#333" }}>
        <ReactQuill 
          theme="snow" 
          value={value || ""} 
          onChange={onChange} 
          modules={modules}
          style={{ height: '500px', marginBottom: '40px' }}
        />
      </div>
    </div>
  );
};

const ColorField = ({ label, value, onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={styleLabel}>{label}</label>
    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
      <input 
        type="color" 
        value={value && value !== "transparent" ? value : "#ffffff"} 
        onChange={(e) => onChange(e.target.value)} 
        className="admin-form-input" 
        style={{ height: 40, width: 60, padding: 2, cursor: "pointer", border: "1px solid var(--glass-border)" }} 
      />
      <div style={{ flex: 1, fontSize: 13, color: "var(--text-secondary)", fontStyle: value === "transparent" ? "italic" : "normal" }}>
        {value === "transparent" || !value ? "Trong suốt (Transparent)" : value}
      </div>
      {(value && value !== "transparent") && (
        <button 
          onClick={() => onChange("transparent")}
          style={{ 
            background: "rgba(239, 68, 68, 0.1)", 
            border: "1px solid rgba(239, 68, 68, 0.2)", 
            color: "var(--danger)", 
            padding: "8px 12px", 
            borderRadius: 8, 
            fontSize: 12, 
            cursor: "pointer",
            transition: "all 0.2s"
          }}
          title="Đặt về trong suốt"
        >
          Xóa
        </button>
      )}
    </div>
  </div>
);

const SelectField = ({ label, value, onChange, options }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={styleLabel}>{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)} className="admin-form-input">
      {options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

const UnitField = ({ label, value, onChange }) => (
  <div style={{ marginBottom: 12 }}>
    <UnitInput label={label} value={value} onChange={onChange} />
  </div>
);

const SlidesField = ({ label, value = [], onChange }) => {
  const addSlide = () => {
    const newSlides = [...value, { imageUrl: "", link: "" }];
    onChange(newSlides);
  };

  const removeSlide = (index) => {
    const newSlides = value.filter((_, i) => i !== index);
    onChange(newSlides);
  };

  const updateSlide = (index, field, val) => {
    const newSlides = [...value];
    newSlides[index] = { ...newSlides[index], [field]: val };
    onChange(newSlides);
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ ...styleLabel, fontSize: 12, marginBottom: 10 }}>{label}</label>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {value.map((slide, index) => (
          <div key={index} style={{ background: "rgba(255,255,255,0.05)", padding: 12, borderRadius: 8, border: "1px solid var(--glass-border)", position: "relative" }}>
            <button 
              onClick={() => removeSlide(index)}
              style={{ position: "absolute", top: 8, right: 8, background: "none", border: "none", color: "var(--danger)", cursor: "pointer" }}
            >✕</button>
            <div style={{ marginBottom: 8 }}>
              <label style={{ ...styleLabel, fontSize: 9 }}>Ảnh Slide {index + 1}</label>
              <input 
                type="text" 
                value={slide.imageUrl || ""} 
                onChange={(e) => updateSlide(index, "imageUrl", e.target.value)} 
                className="admin-form-input" 
                placeholder="URL hình ảnh..."
                style={{ fontSize: 12 }}
              />
            </div>
            <div>
              <label style={{ ...styleLabel, fontSize: 9 }}>Link chuyển hướng</label>
              <input 
                type="text" 
                value={slide.link || ""} 
                onChange={(e) => updateSlide(index, "link", e.target.value)} 
                className="admin-form-input" 
                placeholder="URL liên kết (tùy chọn)..."
                style={{ fontSize: 12 }}
              />
            </div>
          </div>
        ))}
        <button 
          onClick={addSlide}
          style={{ ...btnStyle, width: "100%", marginTop: 5, background: "var(--emerald)", color: "white", border: "none" }}
        >+ Thêm Slide mới</button>
      </div>
    </div>
  );
};

const ProductSelectionField = ({ label, value = [], onChange }) => {
  const [allProducts, setAllProducts] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchJSON("/api/products?limit=1000")
      .then(data => setAllProducts(data.products || []))
      .catch(console.error);
  }, []);

  const addProduct = (id) => {
    if (value.length >= 8) {
      toast.error("Tối đa chỉ được chọn 8 sản phẩm!");
      return;
    }
    if (id && !value.includes(id)) {
      onChange([...value, id]);
    }
    setIsOpen(false);
  };

  const removeProduct = (id) => {
    onChange(value.filter(v => v !== id));
  };

  const filteredProducts = allProducts.filter(p => 
    !value.includes(p._id) && 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ ...styleLabel, fontSize: 12, marginBottom: 10 }}>{label} ({value.length}/8)</label>
      
      {/* Hiển thị các sản phẩm đã chọn */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {value.map(id => {
          const prod = allProducts.find(p => p._id === id);
          return (
            <div key={id} style={{ background: "var(--emerald)", color: "white", padding: "4px 10px", borderRadius: 20, fontSize: 11, display: "flex", alignItems: "center", gap: 6 }}>
              <span>{prod ? prod.name : "Đang tải..."}</span>
              <span onClick={() => removeProduct(id)} style={{ cursor: "pointer", fontWeight: "bold" }}>✕</span>
            </div>
          );
        })}
      </div>

      {/* Custom Select Dropdown */}
      <div className="custom-select">
        <div 
          className={`sel-trigger ${isOpen ? 'open' : ''}`} 
          onClick={() => value.length < 8 && setIsOpen(!isOpen)}
          style={{ opacity: value.length >= 8 ? 0.6 : 1, cursor: value.length >= 8 ? "not-allowed" : "pointer" }}
        >
          <span className={`sel-label-text ${value.length === 0 ? 'placeholder' : ''}`}>
            {value.length >= 8 ? "Đã đạt giới hạn 8 sản phẩm" : "Tìm và thêm sản phẩm..."}
          </span>
          <svg className="sel-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M4 6l4 4 4-4"/>
          </svg>
        </div>

        {isOpen && (
          <div className="sel-dropdown open">
            <div className="sel-search-wrap">
              <input 
                className="sel-search" 
                type="text" 
                placeholder="🔍  Tìm tên sản phẩm..." 
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="sel-options">
              {filteredProducts.length > 0 ? (
                filteredProducts.map(p => (
                  <div key={p._id} className="sel-option" onClick={() => addProduct(p._id)}>
                    {/* <span className="opt-icon">🛍️</span> */}
                    <span className="opt-text">{p.name}</span>
                    <span style={{ fontSize: 11, opacity: 0.6 }}>{p.price.toLocaleString()}đ</span>
                  </div>
                ))
              ) : (
                <div className="no-results">Không tìm thấy sản phẩm nào</div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Đóng dropdown khi click ra ngoài */}
      {isOpen && <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }} onClick={() => setIsOpen(false)} />}
    </div>
  );
};

const fieldRenderers = {
  text: TextField,
  number: NumberField,
  textarea: TextAreaField,
  richText: RichTextField,
  color: ColorField,
  select: SelectField,
  unit: UnitField,
  slides: SlidesField,
  productSelection: ProductSelectionField
};

// --- Main PageBuilder Component ---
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

  function getBlockByPath(blocks, path) {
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

  function removeColumn(layoutIndex, colIndex) {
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
  }

  function createBlock(template) {
    const block = structuredClone(template);
    block.id = createId();
    if (block.columns) {
      block.columns = block.columns.map(col => col.map(child => createBlock(child)));
    }
    return block;
  }

  function addBlock(template) {
    setBlocks(b => [...b, createBlock(template)]);
  }

  function addComponentToColumn(template, path) {
    const newComponent = createBlock(template);
    const newBlocks = JSON.parse(JSON.stringify(blocks));
    const [blockIndex, colIndex] = path;
    const targetColumn = newBlocks[blockIndex]?.columns?.[colIndex];
    if (targetColumn) {
      targetColumn.push(newComponent);
      setBlocks(newBlocks);
    }
  }

  function updateBlockNestedProp(path, group, key, value) {
    setBlocks(prev => {
      const newBlocks = JSON.parse(JSON.stringify(prev));
      let targetBlock = null;

      if (path.length === 1) {
        targetBlock = newBlocks[path[0]];
      } else if (path.length === 2) {
        // Cập nhật style cho column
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
  }

  function onDragStart() {
    setIsDraggingGlobal(true);
  }

  function onDragEnd(result) {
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
  }

  function removeBlock(path) {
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
  }

  async function save() {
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
          oldSlug: editSlug // Gửi kèm slug cũ nếu đang chỉnh sửa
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
  }

  function renderSpacingControls(blk, path) {
    const getVal = (key) => blk.props.style?.[key] || "0px";
    const update = (key, val) => updateBlockNestedProp(path, "style", key, val);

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
  }

  function renderBlock(blk, index, path = []) {
    return blk.type === "layout" ? renderLayoutBlock(blk, index, path) : renderComponentBlock(blk, index, path);
  }

  function renderComponentBlock(blk, index, path) {
    const previewStyle = blk.type === 'text' ? {
      color: blk.props.style?.color,
      fontSize: '13px', // Giữ nhỏ trong editor nhưng áp dụng các style khác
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
  }

  function renderLayoutBlock(blk, index, path) {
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
                          {/* Nút cài đặt & xóa cho Column */}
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
                         
                          {col.map((comp, compIndex) => renderBlock(comp, compIndex, [index, colIndex, compIndex]))}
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
  }

  const editingBlock = getBlockByPath(blocks, editingPath);
  const schema = editingBlock ? blockSchemas[editingBlock.type] : null;

  function renderField(field, path, currentBlock) {
    const { name, label, type, options, group = "content" } = field;
    const value = currentBlock.props[group]?.[name];
    const onChange = (val) => updateBlockNestedProp(path, group, name, val);
    const Renderer = fieldRenderers[type];
    return Renderer ? <Renderer key={name} label={label} value={value} onChange={onChange} options={options} /> : null;
  }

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
                <button key={k} onClick={() => addBlock(layoutTemplates[k])} style={btnStyle}>{k}</button>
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
      {editingPath && editingBlock && schema && (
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
                      {section.fields.map(field => renderField(field, editingPath, editingBlock))}
                    </div>
                  </div>
                ))}
                <div style={{ borderTop: "1px solid var(--glass-border)", paddingTop: 20 }}>
                  {renderSpacingControls(editingBlock, editingPath)}
                </div>
              </div>
              <div style={{ marginTop: 25, textAlign: "right" }}>
                <button onClick={() => setEditingPath(null)} style={{ ...saveBtnStyle, width: "auto", padding: "10px 30px" }}>Done</button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}

const btnStyle = { padding: "10px 14px", cursor: "pointer", background: "var(--glass-bg)", border: "1px solid var(--glass-border)", borderRadius: 12, fontSize: 13, fontWeight: 500, transition: "all 0.2s", color: "var(--text-secondary)", backdropFilter: "blur(10px)" };
const saveBtnStyle = { background: "linear-gradient(135deg, var(--emerald), var(--gold))", color: "#fff", border: "none", borderRadius: 12, cursor: "pointer", fontWeight: 600, fontSize: 16, boxShadow: "0 8px 32px rgba(5, 150, 105, 0.2)" };
const labelStyle = { display: "block", marginBottom: 8, fontWeight: 600, fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" };
const sectionTitleStyle = { fontWeight: 600, marginBottom: 16, fontSize: 15, color: "var(--text-primary)", textTransform: "uppercase", letterSpacing: "1px" };
const blockHeaderStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 15 };
const dragHandleStyle = { cursor: "grab", color: "var(--text-muted)", padding: "6px 10px", background: "var(--glass-bg)", borderRadius: 8, fontSize: 14, border: "1px solid var(--glass-border)" };
const blockTypeStyle = { fontWeight: 700, textTransform: "uppercase", fontSize: 11, color: "var(--emerald-light)", letterSpacing: "0.5px" };
const removeBtnStyle = { background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "var(--danger)", cursor: "pointer", fontSize: 14, width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" };
const styleLabel = { fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", display: "block", marginBottom: 6, fontWeight: 600 };
const editBtnStyle = { background: "var(--glass-bg)", border: "1px solid var(--glass-border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 14, width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" };
const modalOverlayStyle = { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 };
const modalContentStyle = { background: "var(--bg-dark)", padding: 32, borderRadius: 24, width: "900px", maxWidth: "95vw", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", border: "1px solid var(--glass-border)", position: "relative" };

function getDragStyle(style, snapshot, isLayout = false) {
  if (!snapshot.isDragging) return { ...style, transition: "all 0.2s ease", backdropFilter: "blur(10px)", background: "var(--glass-bg)", border: "1px solid var(--glass-border)", padding: isLayout ? 24 : 20, borderRadius: 16, marginBottom: 20 };
  return { ...style, position: "fixed", zIndex: 9999, background: "var(--glass-hover)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", border: "1px solid var(--emerald-light)", padding: isLayout ? 24 : 20, borderRadius: 16, pointerEvents: "none", cursor: "grabbing", left: style.left, top: style.top };
}
