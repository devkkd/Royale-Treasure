"use client";

import { useState } from "react";
import { FiX, FiSave, FiRefreshCw, FiCode, FiAlertCircle } from "react-icons/fi";
import ImageUploader from "@/components/admin/ImageUploader";
import HtmlEditor from "@/components/admin/HtmlEditor";
import { buildAutoBlogSeo, getBlogSchema, parseCustomSchemaJson } from "@/lib/seo";

function toDateInputValue(iso) {
  if (!iso) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10);
  return parsed.toISOString().slice(0, 10);
}

function buildInitialBlogForm(initialData, isEditing) {
  if (initialData && isEditing) {
    const coverImage = initialData.coverImage || initialData.images?.[0] || "";
    const existingImages = Array.isArray(initialData.images)
      ? initialData.images
      : coverImage
      ? [coverImage]
      : [];

    const customSchemaStr =
      typeof initialData.seo?.customSchema === "string"
        ? initialData.seo.customSchema
        : initialData.seo?.customSchema
        ? JSON.stringify(initialData.seo.customSchema, null, 2)
        : "";

    return {
      title: initialData.title || "",
      slug: initialData.slug || "",
      category: initialData.category || "Heritage Journal",
      author: initialData.author || "Royale Treasure",
      excerpt: initialData.excerpt || "",
      content: initialData.content || "",
      coverImage,
      images: existingImages,
      tagsText: Array.isArray(initialData.tags) ? initialData.tags.join(", ") : "",
      readTime: initialData.readTime || "",
      publishedDate: toDateInputValue(initialData.publishedAt || initialData.createdAt),
      status: initialData.status || "published",
      featured: Boolean(initialData.featured),
      seo: {
        metaTitle: initialData.seo?.metaTitle || "",
        metaDescription: initialData.seo?.metaDescription || "",
        keywords: initialData.seo?.keywords || "",
        schema: initialData.seo?.schema || "BlogPosting",
        customSchema: customSchemaStr,
      },
    };
  }

  return {
    title: "",
    slug: "",
    category: "Heritage Journal",
    author: "Royale Treasure",
    excerpt: "",
    content: "",
    coverImage: "",
    images: [],
    tagsText: "",
    readTime: "",
    publishedDate: toDateInputValue(),
    status: "published",
    featured: false,
    seo: {
      metaTitle: "",
      metaDescription: "",
      keywords: "",
      schema: "BlogPosting",
      customSchema: "",
    },
  };
}

export default function BlogModal(props) {
  if (!props.isOpen) return null;
  const modalKey = props.isEditing ? `edit-blog-${props.initialData?.id}` : "create-blog";
  return <BlogModalContent key={modalKey} {...props} />;
}

function BlogModalContent({ onClose, onSubmit, initialData, isEditing }) {
  const [formData, setFormData] = useState(() =>
    buildInitialBlogForm(initialData, isEditing)
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSchemaPreview, setShowSchemaPreview] = useState(false);

  const customSchemaRaw = (formData.seo?.customSchema || "").trim();
  const customSchemaInvalid =
    customSchemaRaw !== "" && parseCustomSchemaJson(customSchemaRaw) === null;

  const tagsList = formData.tagsText
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const handleAutoGenerateSeo = () => {
    const generated = buildAutoBlogSeo({
      ...formData,
      tags: tagsList,
      seo: {
        schema: formData.seo?.schema || "BlogPosting",
        customSchema: formData.seo?.customSchema || "",
      },
    });
    setFormData((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        metaTitle: generated.metaTitle,
        metaDescription: generated.metaDescription,
        keywords: generated.keywords,
        schema: generated.schema,
      },
    }));
  };

  const liveSchemaPreview = getBlogSchema({
    ...formData,
    id: initialData?.id || "new",
    slug: formData.slug || "preview-article",
    tags: tagsList,
    publishedAt: formData.publishedDate
      ? new Date(`${formData.publishedDate}T09:00:00.000Z`).toISOString()
      : new Date().toISOString(),
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.startsWith("seo.")) {
      const field = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        seo: { ...prev.seo, [field]: value },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Blog title is required";
    if (!formData.excerpt.trim()) newErrors.excerpt = "Excerpt summary is required";
    if (!formData.content.trim()) newErrors.content = "Blog content is required";
    if (customSchemaInvalid) {
      newErrors["seo.customSchema"] = "Custom Schema must be a valid JSON object";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      title: formData.title.trim(),
      slug: formData.slug.trim(),
      category: formData.category.trim() || "Heritage Journal",
      author: formData.author.trim() || "Royale Treasure",
      excerpt: formData.excerpt.trim(),
      content: formData.content.trim(),
      coverImage: formData.coverImage.trim() || formData.images[0] || "",
      images: formData.images,
      tags: tagsList,
      readTime: formData.readTime.trim(),
      publishedAt: formData.publishedDate
        ? new Date(`${formData.publishedDate}T09:00:00.000Z`).toISOString()
        : undefined,
      status: formData.status,
      featured: Boolean(formData.featured),
      seo: {
        metaTitle: formData.seo.metaTitle.trim(),
        metaDescription: formData.seo.metaDescription.trim(),
        keywords: formData.seo.keywords.trim(),
        schema: formData.seo.schema || "BlogPosting",
        customSchema: formData.seo.customSchema.trim(),
      },
    };

    setLoading(true);
    try {
      const saved = await onSubmit(payload);
      if (saved !== false) {
        setFormData(buildInitialBlogForm(null, false));
        setErrors({});
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0, 0, 0, 0.5)" }}
    >
      <div
        className="rounded-lg shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto"
        style={{
          background: "var(--color-royale-cream)",
          borderColor: "var(--color-royale-border)",
        }}
      >
        {/* Header */}
        <div
          className="sticky top-0 flex justify-between items-center p-6 border-b z-10"
          style={{
            background: "var(--color-royale-cream)",
            borderColor: "var(--color-royale-border)",
          }}
        >
          <h2 className="text-2xl font-bold" style={{ color: "var(--color-royale)" }}>
            {isEditing ? "Edit Blog Post" : "Create New Blog Post"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-lg transition"
            disabled={loading}
          >
            <FiX size={24} style={{ color: "var(--color-royale)" }} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="md:col-span-2">
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royale-brown)" }}
              >
                Blog Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Restoring Rajasthan's Historic Havelis"
                className="w-full px-4 py-2 rounded border focus:outline-none transition"
                style={{
                  borderColor: errors.title ? "#ef4444" : "var(--color-royale-border)",
                }}
                disabled={loading}
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>

            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royale-brown)" }}
              >
                URL Slug (Optional)
              </label>
              <input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                placeholder="auto-generated-from-title"
                className="w-full px-4 py-2 rounded border focus:outline-none transition"
                style={{ borderColor: "var(--color-royale-border)" }}
                disabled={loading}
              />
            </div>

            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royale-brown)" }}
              >
                Category
              </label>
              <input
                type="text"
                name="category"
                list="blog-category-suggestions"
                value={formData.category}
                onChange={handleInputChange}
                placeholder="e.g., Heritage Restoration"
                className="w-full px-4 py-2 rounded border focus:outline-none transition"
                style={{ borderColor: "var(--color-royale-border)" }}
                disabled={loading}
              />
              <datalist id="blog-category-suggestions">
                <option value="Heritage Restoration" />
                <option value="Curation & Interiors" />
                <option value="Jaipur Architecture" />
                <option value="Hospitality Design" />
                <option value="Antique Craftsmanship" />
              </datalist>
            </div>

            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royale-brown)" }}
              >
                Author
              </label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                placeholder="e.g., Vikramaditya Singh Bijoliya"
                className="w-full px-4 py-2 rounded border focus:outline-none transition"
                style={{ borderColor: "var(--color-royale-border)" }}
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royale-brown)" }}
                >
                  Publish Date
                </label>
                <input
                  type="date"
                  name="publishedDate"
                  value={formData.publishedDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded border focus:outline-none transition text-sm"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royale-brown)" }}
                >
                  Read Time
                </label>
                <input
                  type="text"
                  name="readTime"
                  value={formData.readTime}
                  onChange={handleInputChange}
                  placeholder="Auto (e.g. 4 min read)"
                  className="w-full px-3 py-2 rounded border focus:outline-none transition text-sm"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Excerpt */}
          <div className="mb-6">
            <label
              className="block text-sm font-semibold mb-2"
              style={{ color: "var(--color-royale-brown)" }}
            >
              Excerpt / Short Summary *
            </label>
            <textarea
              name="excerpt"
              value={formData.excerpt}
              onChange={handleInputChange}
              placeholder="A brief 1-2 sentence summary shown on blog cards..."
              rows="2"
              className="w-full px-4 py-2 rounded border focus:outline-none transition"
              style={{
                borderColor: errors.excerpt ? "#ef4444" : "var(--color-royale-border)",
              }}
              disabled={loading}
            />
            {errors.excerpt && <p className="text-red-500 text-xs mt-1">{errors.excerpt}</p>}
          </div>

          {/* Content */}
          <div className="mb-6">
            <label
              className="block text-sm font-semibold mb-1"
              style={{ color: "var(--color-royale-brown)" }}
            >
              Article Content *
            </label>
            <HtmlEditor
              value={formData.content}
              onChange={(html) => {
                setFormData((prev) => ({ ...prev, content: html }));
                if (errors.content) {
                  setErrors((prev) => ({ ...prev, content: "" }));
                }
              }}
              placeholder="Write your full heritage story here with formatting, images, and more..."
              error={errors.content}
              disabled={loading}
            />
          </div>

          {/* Cover Image */}
          <div className="mb-6">
            <label
              className="block text-sm font-semibold mb-2"
              style={{ color: "var(--color-royale-brown)" }}
            >
              Cover Image
            </label>
            <ImageUploader
              mode="single"
              currentImage={formData.coverImage}
              onImageUpload={(url) =>
                setFormData((prev) => ({
                  ...prev,
                  coverImage: url,
                  images: url
                    ? [url, ...prev.images.filter((img) => img !== url)]
                    : prev.images,
                }))
              }
            />
          </div>

          {/* Tags, Status & Featured */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royale-brown)" }}
              >
                Tags (comma-separated)
              </label>
              <input
                type="text"
                name="tagsText"
                value={formData.tagsText}
                onChange={handleInputChange}
                placeholder="Heritage Restoration, Jaipur, Interiors"
                className="w-full px-4 py-2 rounded border focus:outline-none transition"
                style={{ borderColor: "var(--color-royale-border)" }}
                disabled={loading}
              />
            </div>

            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royale-brown)" }}
              >
                Publish Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-4 py-2 rounded border focus:outline-none transition"
                style={{ borderColor: "var(--color-royale-border)" }}
                disabled={loading}
              >
                <option value="published">Published (Live on /blog)</option>
                <option value="draft">Draft (Hidden from public)</option>
              </select>
            </div>
          </div>

          <div className="mb-8 flex items-center gap-3">
            <input
              type="checkbox"
              name="featured"
              checked={formData.featured}
              onChange={handleInputChange}
              id="blog-featured"
              className="w-4 h-4 rounded"
              disabled={loading}
            />
            <label
              htmlFor="blog-featured"
              className="text-sm font-semibold cursor-pointer"
              style={{ color: "var(--color-royale-brown)" }}
            >
              Mark as Featured Story ⭐
            </label>
          </div>

          {/* SEO & Schema Section */}
          <div
            className="mb-8 rounded-lg border p-5"
            style={{
              borderColor: "var(--color-royale-border)",
              background: "rgba(255,255,255,0.55)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-lg font-semibold" style={{ color: "var(--color-royale)" }}>
                  SEO &amp; Structured Data Schema
                </h3>
                <p className="text-xs" style={{ color: "var(--color-royale-brown-mid)" }}>
                  Set custom Meta Title, Meta Description, Keywords &amp; Schema JSON-LD per blog. Blank fields auto-generate on save.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAutoGenerateSeo}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition hover:bg-gray-100"
                  style={{
                    color: "var(--color-royale)",
                    borderColor: "var(--color-royale-border)",
                  }}
                >
                  <FiRefreshCw size={13} />
                  Auto-Fill SEO
                </button>
                <button
                  type="button"
                  onClick={() => setShowSchemaPreview((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition hover:bg-gray-100"
                  style={{
                    color: "var(--color-royale-brown)",
                    borderColor: "var(--color-royale-border)",
                  }}
                >
                  <FiCode size={13} />
                  {showSchemaPreview ? "Hide Schema" : "Preview Schema"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royale-brown)" }}
                >
                  Schema.org Type
                </label>
                <select
                  name="seo.schema"
                  value={formData.seo?.schema || "BlogPosting"}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 rounded border focus:outline-none transition bg-white"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                >
                  <option value="BlogPosting">BlogPosting (Recommended for Journal Posts)</option>
                  <option value="Article">Article (Editorial / Essay)</option>
                  <option value="NewsArticle">NewsArticle (Press / Exhibition News)</option>
                  <option value="CreativeWork">CreativeWork (Design Story / Portfolio Essay)</option>
                </select>
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royale-brown)" }}
                >
                  Meta Title
                </label>
                <input
                  type="text"
                  name="seo.metaTitle"
                  value={formData.seo?.metaTitle || ""}
                  onChange={handleInputChange}
                  placeholder="Auto-generated from blog title if left blank"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition bg-white"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                  maxLength="70"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.seo?.metaTitle?.length || 0}/60 recommended characters
                </p>
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royale-brown)" }}
                >
                  Meta Description
                </label>
                <textarea
                  name="seo.metaDescription"
                  value={formData.seo?.metaDescription || ""}
                  onChange={handleInputChange}
                  placeholder="Auto-generated from excerpt and content if left blank"
                  rows="3"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition bg-white"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                  maxLength="170"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.seo?.metaDescription?.length || 0}/160 recommended characters
                </p>
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royale-brown)" }}
                >
                  Keywords
                </label>
                <input
                  type="text"
                  name="seo.keywords"
                  value={formData.seo?.keywords || ""}
                  onChange={handleInputChange}
                  placeholder="e.g., heritage restoration jaipur, royale treasure, antique interiors"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition bg-white"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-1"
                  style={{ color: "var(--color-royale-brown)" }}
                >
                  Custom Schema JSON-LD Override / Extra Fields (Optional)
                </label>
                <p className="text-xs mb-2" style={{ color: "var(--color-royale-brown-mid)" }}>
                  Add extra Schema.org properties as a JSON object (merged into the auto{" "}
                  <code>{formData.seo?.schema || "BlogPosting"}</code> schema). Example:{" "}
                  <code>{`{"about": "Heritage Restoration in Jaipur"}`}</code>
                </p>
                <textarea
                  name="seo.customSchema"
                  value={formData.seo?.customSchema || ""}
                  onChange={handleInputChange}
                  placeholder={`{\n  "about": "Heritage Restoration & Antiques",\n  "award": "Featured Craft Essay"\n}`}
                  rows="4"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition font-mono text-xs bg-white"
                  style={{
                    borderColor:
                      customSchemaInvalid || errors["seo.customSchema"]
                        ? "#ef4444"
                        : "var(--color-royale-border)",
                  }}
                  disabled={loading}
                />
                {customSchemaInvalid && (
                  <p className="text-red-500 text-xs mt-1">
                    Invalid JSON object syntax — please enter valid JSON (e.g., {`{"key": "value"}`}).
                  </p>
                )}
              </div>

              {showSchemaPreview && (
                <div>
                  <p
                    className="text-xs font-semibold mb-1.5"
                    style={{ color: "var(--color-royale-brown)" }}
                  >
                    Live JSON-LD Schema Preview
                  </p>
                  <pre className="max-h-60 overflow-auto rounded border border-[#d4c4b0] bg-white p-3 text-[11px] leading-relaxed text-[#2b2b2b]">
                    {JSON.stringify(liveSchemaPreview, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {Object.values(errors).some(Boolean) && (
            <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-2 text-xs text-red-700 flex items-center gap-2">
              <FiAlertCircle size={14} />
              <span>Please fix required fields: {Object.values(errors).filter(Boolean).join(", ")}</span>
            </div>
          )}

          <div
            className="flex gap-4 pt-6 border-t"
            style={{ borderColor: "var(--color-royale-border)" }}
          >
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition hover:opacity-90 disabled:opacity-70"
              style={{ background: "var(--color-royale)" }}
            >
              <FiSave size={18} />
              {loading ? "Saving..." : isEditing ? "Update Blog Post" : "Create Blog Post"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-lg font-bold border transition hover:bg-gray-50 disabled:opacity-70"
              style={{
                color: "var(--color-royale)",
                borderColor: "var(--color-royale-border)",
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
