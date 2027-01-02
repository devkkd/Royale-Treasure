"use client";

import { useState } from "react";
import { FiX, FiSave, FiAlertCircle, FiCode, FiRefreshCw } from "react-icons/fi";
import ImageUploader from "./ImageUploader";
import { buildAutoProductSeo, getProductSchema } from "@/lib/seo";

function buildInitialFormData(initialData, isEditing) {
  if (isEditing && initialData) {
    const existingImages =
      Array.isArray(initialData.images) && initialData.images.length > 0
        ? initialData.images
        : initialData.mainImage
          ? [initialData.mainImage]
          : [];

    const existingFeatures = Array.isArray(initialData.details?.features)
      ? initialData.details.features.join("\n")
      : "";

    return {
      name: initialData.name || initialData.title || "",
      slug: initialData.slug || "",
      category: initialData.category || "Heritage Collection",
      tagline: initialData.tagline || "",
      description: initialData.description || "",
      period: initialData.period || "",
      material: initialData.material || "",
      origin: initialData.origin || "",
      featuresText: existingFeatures,
      mainImage: initialData.mainImage || existingImages[0] || "",
      images: existingImages,
      dimensions: initialData.dimensions || { length: "", width: "", height: "" },
      condition: initialData.condition || "Good",
      status: initialData.status || "in-stock",
      featured: initialData.featured || false,
      seo: initialData.seo || {
        metaTitle: "",
        metaDescription: "",
        keywords: "",
        schema: "Product",
      },
    };
  }

  return {
    name: "",
    slug: "",
    category: "Heritage Collection",
    tagline: "",
    description: "",
    period: "",
    material: "",
    origin: "",
    featuresText: "",
    mainImage: "",
    images: [],
    dimensions: { length: "", width: "", height: "" },
    condition: "Good",
    status: "in-stock",
    featured: false,
    seo: {
      metaTitle: "",
      metaDescription: "",
      keywords: "",
      schema: "Product",
    },
  };
}

export default function ProductModal(props) {
  if (!props.isOpen) return null;
  const modalKey = props.isEditing ? `edit-${props.initialData?.id}` : "create-new";
  return <ProductModalContent key={modalKey} {...props} />;
}

function ProductModalContent({
  onClose,
  onSubmit,
  initialData,
  isEditing,
}) {
  const [formData, setFormData] = useState(() =>
    buildInitialFormData(initialData, isEditing)
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSchemaPreview, setShowSchemaPreview] = useState(false);

  const handleAutoGenerateSeo = () => {
    const generated = buildAutoProductSeo({
      ...formData,
      seo: { schema: formData.seo?.schema || "Product" },
    });
    setFormData((prev) => ({
      ...prev,
      seo: {
        metaTitle: generated.metaTitle,
        metaDescription: generated.metaDescription,
        keywords: generated.keywords,
        schema: generated.schema,
      },
    }));
  };

  const liveSchemaPreview = getProductSchema({
    ...formData,
    id: initialData?.id || "new",
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.startsWith("dimensions.")) {
      const field = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        dimensions: { ...prev.dimensions, [field]: value },
      }));
    } else if (name.startsWith("seo.")) {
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

    if (!formData.name.trim()) newErrors.name = "Product name is required";
    if (!formData.tagline.trim()) newErrors.tagline = "Tagline is required";
    if (!formData.description.trim())
      newErrors.description = "Description is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const features = formData.featuresText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      name: formData.name.trim(),
      slug: formData.slug.trim(),
      category: formData.category.trim() || "Heritage Collection",
      tagline: formData.tagline.trim(),
      description: formData.description.trim(),
      period: formData.period.trim(),
      material: formData.material.trim(),
      origin: formData.origin.trim(),
      mainImage: formData.images[0] || formData.mainImage || "",
      images: formData.images,
      dimensions: formData.dimensions,
      condition: formData.condition,
      status: formData.status,
      featured: formData.featured,
      seo: formData.seo,
      ...(features.length > 0 ? { features } : {}),
    };

    setLoading(true);
    try {
      const saved = await onSubmit(payload);
      if (saved !== false) {
        setFormData(buildInitialFormData(null, false));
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
        className="rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        style={{
          background: "var(--color-royale-cream)",
          borderColor: "var(--color-royale-border)",
          border: "1px solid var(--color-royale-border)",
        }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 flex justify-between items-center px-8 py-6 border-b"
          style={{
            background: "var(--color-royale-cream)",
            borderColor: "var(--color-royale-border)",
          }}
        >
          <h2 className="text-2xl font-bold" style={{ color: "var(--color-royale)" }}>
            {isEditing ? "Edit Product" : "Create New Product"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-200 transition"
            disabled={loading}
          >
            <FiX size={24} style={{ color: "var(--color-royale)" }} />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} noValidate className="p-8">
          {/* Name & Tagline */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royale-brown)" }}
              >
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., The Marquee Dining Hall"
                className={`w-full px-4 py-2 rounded border focus:outline-none transition ${errors.name ? "border-red-500" : ""
                  }`}
                style={{
                  borderColor: errors.name ? "#ef4444" : "var(--color-royale-border)",
                }}
                disabled={loading}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <FiAlertCircle size={14} />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royale-brown)" }}
              >
                Tagline *
              </label>
              <input
                type="text"
                name="tagline"
                value={formData.tagline}
                onChange={handleInputChange}
                placeholder="e.g., A Celebration of Gathering"
                className={`w-full px-4 py-2 rounded border focus:outline-none transition ${errors.tagline ? "border-red-500" : ""
                  }`}
                style={{
                  borderColor: errors.tagline ? "#ef4444" : "var(--color-royale-border)",
                }}
                disabled={loading}
              />
              {errors.tagline && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <FiAlertCircle size={14} />
                  {errors.tagline}
                </p>
              )}
            </div>
          </div>

          {/* Category & Slug */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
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
                value={formData.category}
                onChange={handleInputChange}
                placeholder="e.g., Heritage Furniture | Rustic Dining"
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
                URL Slug <span className="text-xs font-normal">(auto-generated if blank)</span>
              </label>
              <input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                placeholder="e.g., marquee-dining-hall"
                className="w-full px-4 py-2 rounded border focus:outline-none transition"
                style={{ borderColor: "var(--color-royale-border)" }}
                disabled={loading}
              />
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <label
              className="block text-sm font-semibold mb-2"
              style={{ color: "var(--color-royale-brown)" }}
            >
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Tell the story of this piece..."
              rows="4"
              className={`w-full px-4 py-2 rounded border focus:outline-none transition ${errors.description ? "border-red-500" : ""
                }`}
              style={{
                borderColor: errors.description ? "#ef4444" : "var(--color-royale-border)",
              }}
              disabled={loading}
            />
            {errors.description && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <FiAlertCircle size={14} />
                {errors.description}
              </p>
            )}
          </div>

          {/* Key Features */}
          <div className="mb-6">
            <label
              className="block text-sm font-semibold mb-2"
              style={{ color: "var(--color-royale-brown)" }}
            >
              Key Features <span className="text-xs font-normal">(one per line, optional)</span>
            </label>
            <textarea
              name="featuresText"
              value={formData.featuresText}
              onChange={handleInputChange}
              placeholder={"Handcrafted solid timber\nNatural grain finish\nBespoke heritage design"}
              rows="3"
              className="w-full px-4 py-2 rounded border focus:outline-none transition"
              style={{ borderColor: "var(--color-royale-border)" }}
              disabled={loading}
            />
          </div>

          {/* Details Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4" style={{ color: "var(--color-royale)" }}>
              Product Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royale-brown)" }}
                >
                  Period
                </label>
                <input
                  type="text"
                  name="period"
                  value={formData.period}
                  onChange={handleInputChange}
                  placeholder="e.g., 19th Century"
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
                  Material
                </label>
                <input
                  type="text"
                  name="material"
                  value={formData.material}
                  onChange={handleInputChange}
                  placeholder="e.g., Wood, Marble"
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
                  Origin
                </label>
                <input
                  type="text"
                  name="origin"
                  value={formData.origin}
                  onChange={handleInputChange}
                  placeholder="e.g., India, Italy"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Dimensions Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4" style={{ color: "var(--color-royale)" }}>
              Dimensions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royale-brown)" }}
                >
                  Length
                </label>
                <input
                  type="text"
                  name="dimensions.length"
                  value={formData.dimensions.length}
                  onChange={handleInputChange}
                  placeholder="e.g., 100cm"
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
                  Width
                </label>
                <input
                  type="text"
                  name="dimensions.width"
                  value={formData.dimensions.width}
                  onChange={handleInputChange}
                  placeholder="e.g., 80cm"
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
                  Height
                </label>
                <input
                  type="text"
                  name="dimensions.height"
                  value={formData.dimensions.height}
                  onChange={handleInputChange}
                  placeholder="e.g., 120cm"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Images & Status */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4" style={{ color: "var(--color-royale)" }}>
              Media & Status
            </h3>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <ImageUploader
                  mode="multiple"
                  images={formData.images || []}
                  onImageUpload={(nextImages) => {
                    const imageArray = Array.isArray(nextImages)
                      ? nextImages.filter(Boolean)
                      : [nextImages].filter(Boolean);
                    setFormData((prev) => ({
                      ...prev,
                      images: imageArray,
                      mainImage: imageArray[0] || "",
                    }));
                  }}
                />
              </div>

              {/* Condition & Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    className="block text-sm font-semibold mb-2"
                    style={{ color: "var(--color-royale-brown)" }}
                  >
                    Condition
                  </label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded border focus:outline-none transition"
                    style={{ borderColor: "var(--color-royale-border)" }}
                    disabled={loading}
                  >
                    <option value="Pristine">Pristine</option>
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-2"
                    style={{ color: "var(--color-royale-brown)" }}
                  >
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded border focus:outline-none transition"
                    style={{ borderColor: "var(--color-royale-border)" }}
                    disabled={loading}
                  >
                    <option value="in-stock">In Stock</option>
                    <option value="low-stock">Low Stock</option>
                    <option value="out-of-stock">Out of Stock</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Featured Checkbox */}
          <div className="mb-8 flex items-center gap-3 p-4 rounded border" style={{ borderColor: "var(--color-royale-border)" }}>
            <input
              type="checkbox"
              id="featured-checkbox"
              name="featured"
              checked={formData.featured}
              onChange={handleInputChange}
              className="w-4 h-4"
              disabled={loading}
            />
            <label
              htmlFor="featured-checkbox"
              className="text-sm font-semibold cursor-pointer"
              style={{ color: "var(--color-royale-brown)" }}
            >
              Mark as Featured Product ⭐
            </label>
          </div>

          {/* SEO & Auto Schema Section */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-lg font-semibold" style={{ color: "var(--color-royale)" }}>
                  SEO &amp; Auto Schema
                </h3>
                <p className="text-xs" style={{ color: "var(--color-royale-brown-mid)" }}>
                  Blank fields are auto-generated on save along with Schema.org JSON-LD.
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
                  value={formData.seo?.schema || "Product"}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 rounded border focus:outline-none transition"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                >
                  <option value="Product">Product (Recommended)</option>
                  <option value="IndividualProduct">IndividualProduct (One-of-a-kind Antique)</option>
                  <option value="VisualArtwork">VisualArtwork (Sculpture / Art Piece)</option>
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
                  placeholder="Auto-generated from product name if left blank"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                  maxLength="60"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.seo?.metaTitle?.length || 0}/60 characters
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
                  placeholder="Auto-generated from tagline and description if left blank"
                  rows="3"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                  maxLength="160"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.seo?.metaDescription?.length || 0}/160 characters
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
                  placeholder="Auto-generated from category, material & origin if left blank"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition"
                  style={{ borderColor: "var(--color-royale-border)" }}
                  disabled={loading}
                />
              </div>

              {showSchemaPreview && (
                <div>
                  <p className="text-xs font-semibold mb-1.5" style={{ color: "var(--color-royale-brown)" }}>
                    Auto JSON-LD Schema Preview
                  </p>
                  <pre className="max-h-56 overflow-auto rounded border border-[#d4c4b0] bg-white p-3 text-[11px] leading-relaxed text-[#2b2b2b]">
                    {JSON.stringify(liveSchemaPreview, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Footer - Action Buttons */}
          {Object.values(errors).some(Boolean) && (
            <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-2 text-xs text-red-700 flex items-center gap-2">
              <FiAlertCircle size={14} />
              <span>Please fill all required fields: {Object.values(errors).filter(Boolean).join(", ")}</span>
            </div>
          )}
          <div className="flex gap-4 pt-6 border-t" style={{ borderColor: "var(--color-royale-border)" }}>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition hover:opacity-90 disabled:opacity-70"
              style={{ background: "var(--color-royale)" }}
            >
              <FiSave size={18} />
              {loading ? "Saving..." : isEditing ? "Update Product" : "Create Product"}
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
