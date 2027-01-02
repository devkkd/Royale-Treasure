"use client";

import { useRef, useState, useCallback } from "react";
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
  const [isLinkPromptOpen, setIsLinkPromptOpen] = useState(false);
  const [isImagePromptOpen, setIsImagePromptOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");

  const execCommand = useCallback((command, value = null) => {
    if (disabled) return;
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  }, [disabled]);

  const handleAddLink = () => {
    if (!linkUrl.trim()) {
      alert("Please enter a URL");
      return;
    }
    execCommand("createLink", linkUrl);
    setLinkUrl("");
    setIsLinkPromptOpen(false);
    editorRef.current?.focus();
  };

  const handleAddImage = () => {
    if (!imageUrl.trim()) {
      alert("Please enter an image URL");
      return;
    }
    const html = `<img src="${imageUrl}" alt="${imageAlt}" style="max-width:100%; height:auto; margin:10px 0;" />`;
    document.execCommand("insertHTML", false, html);
    setImageUrl("");
    setImageAlt("");
    setIsImagePromptOpen(false);
    editorRef.current?.focus();
  };

  const handleChange = (e) => {
    onChange(e.currentTarget.innerHTML);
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
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "h2")}
            title="Heading 2"
            className="toolbar-btn"
          >
            <FiType size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "h3")}
            title="Heading 3"
            className="toolbar-btn"
          >
            H3
          </button>
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "p")}
            title="Paragraph"
            className="toolbar-btn"
          >
            P
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("bold")}
            title="Bold"
            className="toolbar-btn"
          >
            <FiBold size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("italic")}
            title="Italic"
            className="toolbar-btn"
          >
            <FiItalic size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("underline")}
            title="Underline"
            className="toolbar-btn"
          >
            <FiUnderline size={18} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("insertUnorderedList")}
            title="Bullet List"
            className="toolbar-btn"
          >
            <FiList size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("insertOrderedList")}
            title="Numbered List"
            className="toolbar-btn"
          >
            <FiList size={18} style={{ transform: "scaleX(-1)" }} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("justifyLeft")}
            title="Align Left"
            className="toolbar-btn"
          >
            <FiAlignLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("justifyCenter")}
            title="Align Center"
            className="toolbar-btn"
          >
            <FiAlignCenter size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("justifyRight")}
            title="Align Right"
            className="toolbar-btn"
          >
            <FiAlignRight size={18} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => setIsLinkPromptOpen(true)}
            title="Add Link"
            className="toolbar-btn"
          >
            <FiLink2 size={18} />
          </button>
          <button
            type="button"
            onClick={() => setIsImagePromptOpen(true)}
            title="Insert Image"
            className="toolbar-btn"
          >
            <FiImage size={18} />
          </button>
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "pre")}
            title="Code Block"
            className="toolbar-btn"
          >
            <FiCode size={18} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand("formatBlock", "blockquote")}
            title="Blockquote"
            className="toolbar-btn"
          >
            "
          </button>
          <button
            type="button"
            onClick={() => execCommand("removeFormat")}
            title="Clear Formatting"
            className="toolbar-btn"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div
        ref={editorRef}
        contentEditable={!disabled}
        onInput={handleChange}
        className="editor-content"
        style={{
          borderColor: error ? "#ef4444" : "var(--color-royale-border)",
        }}
        suppressContentEditableWarning
      >
        {value || ""}
      </div>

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
              placeholder="https://example.com"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddLink()}
              className="modal-input"
              autoFocus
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
              placeholder="Alt text (for accessibility)"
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
          padding: 12px;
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
          border: 1px solid #e5e7eb;
          border-radius: 4px;
          background: white;
          cursor: pointer;
          transition: all 0.2s;
          color: var(--color-royale-brown);
        }

        .toolbar-btn:hover:not(:disabled) {
          background: var(--color-royale-cream);
          border-color: var(--color-royale-border);
          color: var(--color-royale);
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
          min-height: 300px;
          max-height: 500px;
          overflow-y: auto;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen,
            Ubuntu, Cantarell, sans-serif;
          line-height: 1.6;
          font-size: 14px;
          outline: none;
          background: white;
        }

        .editor-content:focus {
          outline: 2px solid var(--color-royale);
          outline-offset: -1px;
        }

        .editor-content[contentEditable="false"] {
          background: #f3f4f6;
          opacity: 0.7;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: white;
          border-radius: 8px;
          padding: 24px;
          width: 90%;
          max-width: 400px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .modal-header h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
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
          color: var(--color-royale-brown-mid);
          transition: color 0.2s;
        }

        .modal-close:hover {
          color: var(--color-royale);
        }

        .modal-input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid var(--color-royale-border);
          border-radius: 4px;
          font-size: 14px;
          margin-bottom: 12px;
          font-family: inherit;
        }

        .modal-input:focus {
          outline: none;
          border-color: var(--color-royale);
          box-shadow: 0 0 0 3px rgba(139, 69, 19, 0.1);
        }

        .modal-buttons {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }

        .btn-primary {
          padding: 10px 16px;
          border: none;
          border-radius: 4px;
          background: var(--color-royale);
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: opacity 0.2s;
        }

        .btn-primary:hover {
          opacity: 0.9;
        }

        .btn-secondary {
          padding: 10px 16px;
          border: 1px solid var(--color-royale-border);
          border-radius: 4px;
          background: white;
          color: var(--color-royale-brown);
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }

        .btn-secondary:hover {
          background: var(--color-royale-cream);
        }

        /* Editor content styling */
        .editor-content h2 {
          margin: 16px 0 8px;
          font-size: 20px;
          font-weight: 600;
          color: var(--color-royale);
        }

        .editor-content h3 {
          margin: 12px 0 6px;
          font-size: 16px;
          font-weight: 600;
          color: var(--color-royale-brown);
        }

        .editor-content p {
          margin: 8px 0;
        }

        .editor-content ul,
        .editor-content ol {
          margin: 8px 0 8px 24px;
        }

        .editor-content blockquote {
          margin: 12px 0;
          padding: 12px 16px;
          border-left: 4px solid var(--color-royale);
          background: var(--color-royale-cream);
          font-style: italic;
          color: var(--color-royale-brown);
        }

        .editor-content pre {
          margin: 12px 0;
          padding: 12px 16px;
          background: #f3f4f6;
          border-radius: 4px;
          overflow-x: auto;
          font-family: "Monaco", "Menlo", monospace;
          font-size: 12px;
        }

        .editor-content a {
          color: var(--color-royale);
          text-decoration: underline;
          cursor: pointer;
        }

        .editor-content img {
          max-width: 100%;
          height: auto;
          margin: 12px 0;
        }
      `}</style>
    </div>
  );
}
