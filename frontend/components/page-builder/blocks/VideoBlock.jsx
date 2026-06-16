
import React from "react";

function VideoBlock({ props }) {
  const { url, platform } = props.content || {};
  const style = props.style || {};
  
  const getVideoEmbedUrl = (url, platform) => {
    if (!url) return null;
    if (platform === "youtube") {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = url.match(regExp);
      return match && match[2].length === 11 ? `https://www.youtube.com/embed/${match[2]}` : null;
    }
    if (platform === "vimeo") {
      const regExp = /vimeo.com\/([0-9]+)/;
      const match = url.match(regExp);
      return match ? `https://player.vimeo.com/video/${match[1]}` : null;
    }
    return url;
  };
  
  const embedUrl = getVideoEmbedUrl(url, platform);
  
  return (
    <div style={style}>
      {embedUrl ? (
        <iframe
          width="100%"
          height="100%"
          src={embedUrl}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ borderRadius: "8px", aspectRatio: "16/9" }}
        ></iframe>
      ) : (
        <div style={{ padding: 20, background: "#eee", textAlign: "center" }}>Invalid Video URL</div>
      )}
    </div>
  );
}

export default VideoBlock;
