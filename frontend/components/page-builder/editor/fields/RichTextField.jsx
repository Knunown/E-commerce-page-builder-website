
import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import { styleLabel } from "../../styles";
import 'react-quill/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill'), { 
  ssr: false,
  loading: () => <div style={{ height: '200px', background: 'var(--glass-bg)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>Đang tải trình soạn thảo...</div>
});

const RichTextField = ({ label, value, onChange }) => {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const Quill = require('react-quill').Quill;
      if (Quill) {
        const AlignStyle = Quill.import('attributors/style/align');
        const SizeStyle = Quill.import('attributors/style/size');
        const ColorStyle = Quill.import('attributors/style/color');
        const BackgroundStyle = Quill.import('attributors/style/background');
        const FontStyle = Quill.import('attributors/style/font');
        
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
  }, []);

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

export default RichTextField;
