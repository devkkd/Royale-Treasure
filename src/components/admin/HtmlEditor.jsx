"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import {
  FiBold,
  FiItalic,
  FiUnderline,
  FiLink2,
  FiImage,
  FiCode,
  FiList,
  FiType,
  FiAlignLeft,
  FiAlignCenter,
  FiAlignRight,
  FiX,
} from "react-icons/fi";

export default function HtmlEditor({ value, onChange, placeholder, error, disabled }) {
  const editorRef = useRef(null);
  const [content, setContent] = useState(value || "");
  const [isLinkPromptOpen, setIsLinkPromptOpen] = useState(false);
  const [isImagePromptOpen, setIsImagePromptOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");

  // Update content when value prop changes
  useEffect(() => {
    if (editorRef.current && value !== undefined) {
      setContent(value);
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const execCommand = useCallback(
    (command, value = null) => {
      if (disabled) return;
      try {
        document.execCommand(command, false, value);
      } catch (e) {
        console.error("Command error:", e);
      }
      editorRef.current?.focus();
    },
    [disabled]
  );

  const handleAddLink = () => {
    if (!linkUrl.trim()) {
      alert("Please enter a URL");
      return;
    }
    const url = linkUrl.startsWith("http") ? linkUrl : "https://" + linkUrl;
    const text = linkText.trim() || url;
    const html = `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
    document.execCommand("insertHTML", false, html);
    setLinkUrl("");
    setLinkText("");
    setIsLinkPromptOpen(false);
    editorRef.current?.focus();
  };

  const handleAddImage = () => {
    if (!imageUrl.trim()) {
      alert("Please enter an image URL");
      return;
    }
    const html = `<img src="${imageUrl}" alt="${imageAlt}" style="max-width:100%; height:auto; margin:10px 0; border-radius:4px;" />`;
    document.execCommand("insertHTML", false, html);
    setImageUrl("");
    setImageAlt("");
    setIsImagePromptOpen(false);
    editorRef.current?.focus();
  };

  const handleInput = (e) => {
    const html = e.currentTarget.innerHTML;
    setContent(html);
    onChange(html);
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text/html") || e.clipboardData.getData("text/plain");
    document.execCommand("insertHTML", false, text);
  };

  return (
    <div className="html-editor-wrapper">
      {/* Toolbar */}
      <div
        className="editor-toolbar"
        style={{
          borderColor: "var(--color-royale-border)",
        }}
      >
        {/* Headings */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "<h2>")}
            title="Heading 2"
            className="toolbar-btn"
            disabled={disabled}
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "<h3>")}
            title="Heading 3"
            className="toolbar-btn"
            disabled={disabled}
          >
            H3
          </button>
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "<p>")}
            title="Paragraph"
            className="toolbar-btn"
            disabled={disabled}
          >
            P
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Text Formatting */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("bold")}
            title="Bold (Ctrl+B)"
            className="toolbar-btn"
            disabled={disabled}
          >
            <FiBold size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("italic")}
            title="Italic (Ctrl+I)"
            className="toolbar-btn"
            disabled={disabled}
          >
            <FiItalic size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("underline")}
            title="Underline (Ctrl+U)"
            className="toolbar-btn"
            disabled={disabled}
          >
            <FiUnderline size={18} />
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Lists */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("insertUnorderedList")}
            title="Bullet List"
            className="toolbar-btn"
            disabled={disabled}
          >
            • List
          </button>
          <button
            type="button"
            onClick={() => execCommand("insertOrderedList")}
            title="Numbered List"
            className="toolbar-btn"
            disabled={disabled}
          >
            1. List
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Alignment */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("justifyLeft")}
            title="Align Left"
            className="toolbar-btn"
            disabled={disabled}
          >
            <FiAlignLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("justifyCenter")}
            title="Align Center"
            className="toolbar-btn"
            disabled={disabled}
          >
            <FiAlignCenter size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("justifyRight")}
            title="Align Right"
            className="toolbar-btn"
            disabled={disabled}
          >
            <FiAlignRight size={18} />
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Media & Blocks */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => setIsLinkPromptOpen(true)}
            title="Add Link"
            className="toolbar-btn"
            disabled={disabled}
          >
            <FiLink2 size={18} />
          </button>
          <button
            type="button"
            onClick={() => setIsImagePromptOpen(true)}
            title="Insert Image"
            className="toolbar-btn"
            disabled={disabled}
          >
            <FiImage size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "<pre>")}
            title="Code Block"
            className="toolbar-btn"
            disabled={disabled}
          >
            <FiCode size={18} />
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Special Blocks */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "<blockquote>")}
            title="Blockquote"
            className="toolbar-btn"
            disabled={disabled}
          >
            "
          </button>
          <button
            type="button"
            onClick={() => execCommand("removeFormat")}
            title="Clear Formatting"
            className="toolbar-btn"
            disabled={disabled}
          >
            ✕
          </button>
          <button
            type="button"
            onClick={() => execCommand("undo")}
            title="Undo"
            className="toolbar-btn"
            disabled={disabled}
          >
            ↶
          </button>
          <button
            type="button"
            onClick={() => execCommand("redo")}
            title="Redo"
            className="toolbar-btn"
            disabled={disabled}
          >
            ↷
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div
        ref={editorRef}
        contentEditable={!disabled}
        onInput={handleInput}
        onPaste={handlePaste}
        className="editor-content"
        style={{
          borderColor: error ? "#ef4444" : "var(--color-royale-border)",
          opacity: disabled ? 0.6 : 1,
          pointerEvents: disabled ? "none" : "auto",
        }}
        suppressContentEditableWarning
      />

      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}

      {/* Link Modal */}
      {isLinkPromptOpen && (
        <div className="modal-overlay" onClick={() => setIsLinkPromptOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Link</h3>
              <button
                onClick={() => setIsLinkPromptOpen(false)}
                className="modal-close"
              >
                <FiX size={20} />
              </button>
            </div>
            <input
              type="text"
              placeholder="Link text (e.g., Click here)"
              value={linkText}
              onChange={(e) => setLinkText(e.target.value)}
              className="modal-input"
              autoFocus
            />
            <input
              type="text"
              placeholder="URL (https://example.com)"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddLink()}
              className="modal-input"
            />
            <div className="modal-buttons">
              <button onClick={handleAddLink} className="btn-primary">
                Add Link
              </button>
              <button
                onClick={() => setIsLinkPromptOpen(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {isImagePromptOpen && (
        <div className="modal-overlay" onClick={() => setIsImagePromptOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Insert Image</h3>
              <button
                onClick={() => setIsImagePromptOpen(false)}
                className="modal-close"
              >
                <FiX size={20} />
              </button>
            </div>
            <input
              type="text"
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="modal-input"
              autoFocus
            />
            <input
              type="text"
              placeholder="Alt text (for accessibility & SEO)"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddImage()}
              className="modal-input"
            />
            <div className="modal-buttons">
              <button onClick={handleAddImage} className="btn-primary">
                Insert Image
              </button>
              <button
                onClick={() => setIsImagePromptOpen(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .html-editor-wrapper {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .editor-toolbar {
          display: flex;
          flex-wrap: wrap;
          gap: 0;
          border: 1px solid;
          border-bottom: none;
          border-top-left-radius: 0.5rem;
          border-top-right-radius: 0.5rem;
          padding: 12px 8px;
          background: white;
          align-items: center;
        }

        .toolbar-group {
          display: flex;
          gap: 4px;
          align-items: center;
        }

        .toolbar-divider {
          width: 1px;
          height: 24px;
          background: #e5e7eb;
          margin: 0 8px;
        }

        .toolbar-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          background: white;
          cursor: pointer;
          transition: all 0.15s ease;
          color: var(--color-royale-brown);
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
        }

        .toolbar-btn:hover:not(:disabled) {
          background: var(--color-royale-cream);
          border-color: var(--color-royale);
          color: var(--color-royale);
          transform: translateY(-1px);
        }

        .toolbar-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .toolbar-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .editor-content {
          border: 1px solid;
          border-bottom-left-radius: 0.5rem;
          border-bottom-right-radius: 0.5rem;
          padding: 16px;
          min-height: 350px;
          max-height: 600px;
          overflow-y: auto;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen,
            Ubuntu, Cantarell, sans-serif;
          line-height: 1.6;
          font-size: 15px;
          outline: none;
          background: white;
          color: #1f2937;
        }

        .editor-content:focus {
          outline: 2px solid var(--color-royale);
          outline-offset: -2px;
        }

        /* Content Styles */
        .editor-content h2 {
          margin: 20px 0 10px;
          font-size: 24px;
          font-weight: 700;
          color: var(--color-royale);
          line-height: 1.4;
        }

        .editor-content h3 {
          margin: 16px 0 8px;
          font-size: 18px;
          font-weight: 600;
          color: var(--color-royale-brown);
          line-height: 1.4;
        }

        .editor-content p {
          margin: 10px 0;
          color: #374151;
        }

        .editor-content ul,
        .editor-content ol {
          margin: 10px 0 10px 30px;
          color: #374151;
        }

        .editor-content li {
          margin: 6px 0;
        }

        .editor-content blockquote {
          margin: 15px 0;
          padding: 12px 16px;
          border-left: 4px solid var(--color-royale);
          background: var(--color-royale-cream);
          font-style: italic;
          color: var(--color-royale-brown);
        }

        .editor-content pre {
          margin: 15px 0;
          padding: 12px 16px;
          background: #1f2937;
          color: #f3f4f6;
          border-radius: 4px;
          overflow-x: auto;
          font-family: "Monaco", "Menlo", monospace;
          font-size: 13px;
          line-height: 1.5;
        }

        .editor-content a {
          color: var(--color-royale);
          text-decoration: underline;
          cursor: pointer;
          transition: opacity 0.15s;
        }

        .editor-content a:hover {
          opacity: 0.8;
        }

        .editor-content img {
          max-width: 100%;
          height: auto;
          margin: 15px 0;
          border-radius: 4px;
          display: block;
        }

        .editor-content strong,
        .editor-content b {
          font-weight: 600;
          color: #1f2937;
        }

        .editor-content em,
        .editor-content i {
          font-style: italic;
          color: #374151;
        }

        .editor-content u {
          text-decoration: underline;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }

        .modal-content {
          background: white;
          border-radius: 8px;
          padding: 24px;
          width: 100%;
          max-width: 420px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
          animation: slideUp 0.2s ease;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .modal-header h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          color: var(--color-royale);
        }

        .modal-close {
          border: none;
          background: none;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6b7280;
          transition: color 0.15s;
        }

        .modal-close:hover {
          color: var(--color-royale);
        }

        .modal-input {
          width: 100%;
          padding: 12px;
          border: 1px solid var(--color-royale-border);
          border-radius: 6px;
          font-size: 14px;
          margin-bottom: 12px;
          font-family: inherit;
          transition: all 0.15s;
        }

        .modal-input:focus {
          outline: none;
          border-color: var(--color-royale);
          box-shadow: 0 0 0 3px rgba(139, 69, 19, 0.1);
        }

        .modal-input::placeholder {
          color: #9ca3af;
        }

        .modal-buttons {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 20px;
        }

        .btn-primary {
          padding: 10px 20px;
          border: none;
          border-radius: 6px;
          background: var(--color-royale);
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
          font-size: 14px;
        }

        .btn-primary:hover {
          opacity: 0.9;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(139, 69, 19, 0.2);
        }

        .btn-primary:active {
          transform: translateY(0);
        }

        .btn-secondary {
          padding: 10px 20px;
          border: 1px solid var(--color-royale-border);
          border-radius: 6px;
          background: white;
          color: var(--color-royale-brown);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
          font-size: 14px;
        }

        .btn-secondary:hover {
          background: var(--color-royale-cream);
          border-color: var(--color-royale);
        }

        /* Scrollbar styling */
        .editor-content::-webkit-scrollbar {
          width: 8px;
        }

        .editor-content::-webkit-scrollbar-track {
          background: #f3f4f6;
          border-radius: 4px;
        }

        .editor-content::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 4px;
        }

        .editor-content::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
      `}</style>
    </div>
  );
}
