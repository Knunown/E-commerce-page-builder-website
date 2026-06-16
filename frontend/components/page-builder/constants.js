
export const createId = () => `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const componentTemplates = {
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
      content: { text: "Link text", url: "#" }, 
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

export const layoutTemplates = {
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

export const blockSchemas = {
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

