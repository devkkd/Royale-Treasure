"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import "react-quill/dist/quill.snow.css";

// Dynamically import Quill to avoid SSR issues
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, 4, 5, 6, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ script: "sub" }, { script: "super" }],
    [{ indent: "-1" }, { indent: "+1" }],
    [{ size: ["small", false, "large", "huge"] }],
    [{ font: [] }],
    [{ color: [] }, { background: [] }],
    [{ align: [] }],
    ["blockquote", "code-block"],
    ["link", "image", "video"],
    [{ direction: "rtl" }],
    ["clean"],
  ],
};

const QUILL_FORMATS = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "list",
  "script",
  "indent",
  "size",
  "font",
  "color",
  "background",
  "align",
  "blockquote",
  "code-block",
  "link",
  "image",
  "video",
  "direction",
];

export default function HtmlEditor({ value, onChange, placeholder, error, disabled }) {
  const modules = useMemo(() => QUILL_MODULES, []);
  const formats = useMemo(() => QUILL_FORMATS, []);

  return (
    <div className="html-editor-wrapper">
      <ReactQuill
        theme="snow"
        value={value || ""}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder || "Write your content here..."}
        readOnly={disabled}
        className={`${error ? "editor-error" : ""}`}
      />
      {error && (
        <p className="text-red-500 text-xs mt-2">{error}</p>
      )}
      <style jsx>{`
        .html-editor-wrapper :global(.ql-container) {
          border-bottom-left-radius: 0.5rem;
          border-bottom-right-radius: 0.5rem;
          border: 1px solid var(--color-royale-border);
          font-size: 14px;
          min-height: 300px;
        }

        .html-editor-wrapper :global(.ql-toolbar) {
          border-top-left-radius: 0.5rem;
          border-top-right-radius: 0.5rem;
          border: 1px solid var(--color-royale-border);
          border-bottom: none;
          background: white;
        }

        .html-editor-wrapper :global(.ql-toolbar.ql-snow) {
          padding: 12px;
        }

        .html-editor-wrapper :global(.ql-editor) {
          padding: 16px;
          min-height: 300px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          line-height: 1.6;
        }

        .html-editor-wrapper :global(.ql-editor.ql-blank::before) {
          color: #9ca3af;
          font-style: italic;
        }

        .editor-error :global(.ql-container) {
          border-color: #ef4444;
        }

        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-formats) {
          margin-right: 15px;
        }

        .html-editor-wrapper :global(.ql-toolbar.ql-snow button:hover),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow button:focus),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow button.ql-active),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-picker-label:hover),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-picker-item:hover),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-picker-item.ql-selected) {
          color: var(--color-royale);
        }

        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-stroke) {
          stroke: #444;
        }

        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-fill),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-stroke.ql-fill) {
          fill: #444;
        }

        .html-editor-wrapper :global(.ql-toolbar.ql-snow button:hover .ql-stroke),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow button:focus .ql-stroke),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow button.ql-active .ql-stroke),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-picker-label:hover .ql-stroke),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-picker-item:hover .ql-stroke),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-picker-item.ql-selected .ql-stroke) {
          stroke: var(--color-royale);
        }

        .html-editor-wrapper :global(.ql-toolbar.ql-snow button:hover .ql-fill),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow button:focus .ql-fill),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow button.ql-active .ql-fill),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-picker-label:hover .ql-fill),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-picker-item:hover .ql-fill),
        .html-editor-wrapper :global(.ql-toolbar.ql-snow .ql-picker-item.ql-selected .ql-fill) {
          fill: var(--color-royale);
        }
      `}</style>
    </div>
  );
}
