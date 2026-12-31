"use client";

import { useState, useEffect } from "react";
import { FiX, FiSave, FiAlertCircle } from "react-icons/fi";
import ImageUploader from "./ImageUploader";

export default function ProductModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isEditing,
}) {
  const [formData, setFormData] = useState(getDefaultFormData());
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function getDefaultFormData() {
    return {
      name: "",
      tagline: "",
      description: "",
      period: "",
      material: "",
      origin: "",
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

  // Update form data when initialData or isEditing changes
  useEffect(() => {
    if (isEditing && initialData) {
      console.log("🔄 Loading product data:", initialData.name);
      setFormData({
        name: initialData.name || "",
        tagline: initialData.tagline || "",
        description: initialData.description || "",
        period: initialData.period || "",
        material: initialData.material || "",
        origin: initialData.origin || "",
        mainImage: initialData.mainImage || initialData.images?.[0] || "",
        images: initialData.images || [],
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
      });
      setErrors({});
    } else {
      // Reset form when creating new product
      setFormData(getDefaultFormData());
      setErrors({});
    }
  }, [isEditing, initialData, isOpen]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.startsWith("dimensions.")) {
      const field = name.split(".")[1];
      setFormData({
        ...formData,
        dimensions: { ...formData.dimensions, [field]: value },
      });
    } else if (name.startsWith("seo.")) {
      const field = name.split(".")[1];
      setFormData({
        ...formData,
        seo: { ...formData.seo, [field]: value },
      });
    } else {
      setFormData({
        ...formData,
        [name]: type === "checkbox" ? checked : value,
      });
    }

    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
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

    setLoading(true);
    try {
      await onSubmit(formData);
      setFormData(getDefaultFormData());
      setErrors({});
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0, 0, 0, 0.5)" }}>
      {/* Modal Container */}
      <div
        className="rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        style={{
          background: "var(--color-royal-cream)",
          borderColor: "var(--color-royal-border)",
          border: "1px solid var(--color-royal-border)",
        }}
      >
        {/* Header */}
        <div
          className="sticky top-0 flex justify-between items-center px-8 py-6 border-b"
          style={{
            background: "var(--color-royal-cream)",
            borderColor: "var(--color-royal-border)",
          }}
        >
          <h2
            className="text-2xl font-bold"
            style={{ color: "var(--color-royal)" }}
          >
            {isEditing ? "Edit Product" : "Create New Product"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-200 transition"
            disabled={loading}
          >
            <FiX size={24} style={{ color: "var(--color-royal)" }} />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-8">
          {/* Name & Tagline */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royal-brown)" }}
              >
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., The Marquee Dining Hall"
                className={`w-full px-4 py-2 rounded border focus:outline-none transition ${
                  errors.name ? "border-red-500" : ""
                }`}
                style={{
                  borderColor: errors.name
                    ? "#ef4444"
                    : "var(--color-royal-border)",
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
                style={{ color: "var(--color-royal-brown)" }}
              >
                Tagline *
              </label>
              <input
                type="text"
                name="tagline"
                value={formData.tagline}
                onChange={handleInputChange}
                placeholder="e.g., A Celebration of Gathering"
                className={`w-full px-4 py-2 rounded border focus:outline-none transition ${
                  errors.tagline ? "border-red-500" : ""
                }`}
                style={{
                  borderColor: errors.tagline
                    ? "#ef4444"
                    : "var(--color-royal-border)",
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

          {/* Description */}
          <div className="mb-6">
            <label
              className="block text-sm font-semibold mb-2"
              style={{ color: "var(--color-royal-brown)" }}
            >
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Tell the story of this piece..."
              rows="4"
              className={`w-full px-4 py-2 rounded border focus:outline-none transition ${
                errors.description ? "border-red-500" : ""
              }`}
              style={{
                borderColor: errors.description
                  ? "#ef4444"
                  : "var(--color-royal-border)",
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

          {/* Details Section */}
          <div className="mb-6">
            <h3
              className="text-lg font-semibold mb-4"
              style={{ color: "var(--color-royal)" }}
            >
              Product Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royal-brown)" }}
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
                  style={{ borderColor: "var(--color-royal-border)" }}
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royal-brown)" }}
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
                  style={{ borderColor: "var(--color-royal-border)" }}
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royal-brown)" }}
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
                  style={{ borderColor: "var(--color-royal-border)" }}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Dimensions Section */}
          <div className="mb-6">
            <h3
              className="text-lg font-semibold mb-4"
              style={{ color: "var(--color-royal)" }}
            >
              Dimensions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royal-brown)" }}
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
                  style={{ borderColor: "var(--color-royal-border)" }}
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royal-brown)" }}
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
                  style={{ borderColor: "var(--color-royal-border)" }}
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royal-brown)" }}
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
                  style={{ borderColor: "var(--color-royal-border)" }}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Images & Status */}
          <div className="mb-6">
            <h3
              className="text-lg font-semibold mb-4"
              style={{ color: "var(--color-royal)" }}
            >
              Media & Status
            </h3>
            <div className="grid grid-cols-1 gap-6">
              {/* Multiple Images Uploader */}
              <div>
                <ImageUploader
                  mode="multiple"
                  images={formData.images || []}
                  onImageUpload={(urls) => {
                    // If single URL, add to array. If array, replace.
                    const imageArray = Array.isArray(urls) ? urls : [...(formData.images || []), urls];
                    setFormData({
                      ...formData,
                      images: imageArray,
                      // Also set mainImage to first image if not set
                      mainImage: formData.mainImage || imageArray[0] || "",
                    });
                  }}
                />
              </div>

              {/* Condition & Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    className="block text-sm font-semibold mb-2"
                    style={{ color: "var(--color-royal-brown)" }}
                  >
                    Condition
                  </label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded border focus:outline-none transition"
                    style={{ borderColor: "var(--color-royal-border)" }}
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
                    style={{ color: "var(--color-royal-brown)" }}
                  >
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded border focus:outline-none transition"
                    style={{ borderColor: "var(--color-royal-border)" }}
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
          <div className="mb-8 flex items-center gap-3 p-4 rounded"
            style={{ background: "var(--color-royal-gold)", opacity: 0.1 }}>
            <input
              type="checkbox"
              name="featured"
              checked={formData.featured}
              onChange={handleInputChange}
              className="w-4 h-4"
              disabled={loading}
            />
            <label
              className="text-sm font-semibold cursor-pointer"
              style={{ color: "var(--color-royal-brown)" }}
            >
              Mark as Featured Product ⭐
            </label>
          </div>

          {/* SEO Section */}
          <div className="mb-8">
            <h3
              className="text-lg font-semibold mb-4"
              style={{ color: "var(--color-royal)" }}
            >
              SEO Settings (Optional)
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royal-brown)" }}
                >
                  Meta Title
                </label>
                <input
                  type="text"
                  name="seo.metaTitle"
                  value={formData.seo?.metaTitle || ""}
                  onChange={handleInputChange}
                  placeholder="e.g., Marquee Dining Hall - Heritage Furniture | Royale Treasure"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition"
                  style={{ borderColor: "var(--color-royal-border)" }}
                  disabled={loading}
                  maxLength="60"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.seo?.metaTitle?.length || 0}/60 characters (ideal for search engines)
                </p>
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royal-brown)" }}
                >
                  Meta Description
                </label>
                <textarea
                  name="seo.metaDescription"
                  value={formData.seo?.metaDescription || ""}
                  onChange={handleInputChange}
                  placeholder="e.g., Discover this exquisite heritage dining furniture piece. Handcrafted excellence with timeless appeal."
                  rows="3"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition"
                  style={{ borderColor: "var(--color-royal-border)" }}
                  disabled={loading}
                  maxLength="160"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.seo?.metaDescription?.length || 0}/160 characters (ideal for search engines)
                </p>
              </div>

              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "var(--color-royal-brown)" }}
                >
                  Keywords
                </label>
                <input
                  type="text"
                  name="seo.keywords"
                  value={formData.seo?.keywords || ""}
                  onChange={handleInputChange}
                  placeholder="e.g., heritage furniture, dining hall, antique, handcrafted"
                  className="w-full px-4 py-2 rounded border focus:outline-none transition"
                  style={{ borderColor: "var(--color-royal-border)" }}
                  disabled={loading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Separate keywords with commas
                </p>
              </div>
            </div>
          </div>

          {/* Footer - Action Buttons */}
          <div
            className="flex gap-4 pt-6 border-t"
            style={{ borderColor: "var(--color-royal-border)" }}
          >
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition hover:opacity-90 disabled:opacity-70"
              style={{ background: "var(--color-royal)" }}
            >
              <FiSave size={18} />
              {loading
                ? "Saving..."
                : isEditing
                  ? "Update Product"
                  : "Create Product"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-lg font-bold border transition hover:bg-gray-50 disabled:opacity-70"
              style={{
                color: "var(--color-royal)",
                borderColor: "var(--color-royal-border)",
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
