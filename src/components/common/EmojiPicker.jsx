import EmojiPicker from "emoji-picker-react";
import React from "react";

const Emoji = ({handleEmojiClick}) => {
  return (
    <div className="message-emoji-picker overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950/95 shadow-2xl ring-1 ring-cyan-300/10 backdrop-blur">
      <EmojiPicker
        height={350}
        width={300}
        previewConfig={{ showPreview: false }}
        onEmojiClick={handleEmojiClick}
      />
    </div>
  );
};

export default Emoji;
