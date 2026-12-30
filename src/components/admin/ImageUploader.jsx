"use client";

import { useState } from "react";
import { FiUpload, FiX, FiCheck, FiAlertCircle, FiTrash2 } from "react-icons/fi";

export default function ImageUploader({ 
  onImageUpload, 
  currentImage,
  mode = "single", // "single" or "multiple"
  images = []
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentImage || null);
  const [error, setError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleImageSelect = async (e) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    // For single mode, use first file. For multiple, use all files
    const filesToUpload = mode === "single" ? [fileList[0]] : Array.from(fileList);

    // Validate files
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 10 * 1024 * 1024; // 10MB

    for (const file of filesToUpload) {
      if (!validTypes.includes(file.type)) {
        setError("Invalid image type. Use JPEG, PNG, or WebP.");
        return;
      }

      if (file.size > maxSize) {
        setError(`${file.name} is too large. Maximum 10MB per image.`);
        return;
      }
    }

    setUploading(true);
    setError("");
    setUploadProgress(0);

    try {
      const uploadedUrls = [];

      // Upload each file
      for (let i = 0; i < filesToUpload.length; i++) {
        const file = filesToUpload[i];
        const progressStart = (i / filesToUpload.length) * 70;
        const progressEnd = ((i + 1) / filesToUpload.length) * 70;

        // 1. Get signed upload URL from our backend
        const token = localStorage.getItem("adminToken");
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!uploadRes.ok) {
          const data = await uploadRes.json();
          throw new Error(data.error || "Failed to upload image");
        }

        const { uploadUrl, isLocalMode, accountHash } = await uploadRes.json();
        setUploadProgress(progressStart + 10);

        // 2. If local mode, use base64 (for development)
        if (isLocalMode) {
          const base64 = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(file);
          });
          uploadedUrls.push(base64);
          setUploadProgress(Math.min(progressEnd, 70));
          continue;
        }

        // 3. If Cloudflare mode, upload directly
        const formData = new FormData();
        formData.append("file", file);

        const cfRes = await fetch(uploadUrl, {
          method: "POST",
          body: formData,
        });

        if (!cfRes.ok) {
          throw new Error("Upload to Cloudflare failed");
        }

        const result = await cfRes.json();
        
        // 4. Build image URL with account hash
        const imageId = result.result.id || result.id;
        const imageUrl = `https://imagedelivery.net/${accountHash}/${imageId}/content`;
        
        uploadedUrls.push(imageUrl);
        setUploadProgress(Math.min(progressEnd, 70));
      }

      // Call the callback with all uploaded URLs
      onImageUpload(uploadedUrls);
      setUploadProgress(100);

      setTimeout(() => {
        setUploadProgress(0);
      }, 1000);
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.message || "Upload failed. Please try again.");
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label
        className="block text-sm font-semibold mb-3"
        style={{ color: "var(--color-royal-brown)" }}
      >
        Product {mode === "single" ? "Image" : "Images"} 
        {mode === "multiple" && <span className="text-xs font-normal ml-1">(Multiple)</span>}
      </label>

      {/* Multiple Images Gallery */}
      {mode === "multiple" && images && images.length > 0 && (
        <div className="mb-4">
          <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
            {images.map((img, idx) => (
              <div key={idx} className="relative group rounded-lg overflow-hidden border-2"
                style={{ borderColor: "var(--color-royal-gold)" }}>
                <img
                  src={img}
                  alt={`Product image ${idx + 1}`}
                  className="w-full h-24 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    const newImages = images.filter((_, i) => i !== idx);
                    onImageUpload(newImages);
                  }}
                  className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition"
                  disabled={uploading}
                >
                  <FiTrash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <p className="text-xs mt-2" style={{ color: "var(--color-royal-brown-mid)" }}>
            {images.length} image{images.length !== 1 ? "s" : ""} uploaded
          </p>
        </div>
      )}

      {/* Image Preview (Single Mode) */}
      {mode === "single" && preview && (
        <div className="relative mb-4 rounded-lg overflow-hidden border-2"
          style={{ borderColor: "var(--color-royal-gold)" }}>
          <img
            src={preview}
            alt="Preview"
            className="w-full h-48 object-cover"
          />
          <div className="absolute top-2 right-2 bg-green-500 text-white p-2 rounded-full">
            <FiCheck size={20} />
          </div>
        </div>
      )}

      {/* Upload Progress */}
      {uploading && uploadProgress > 0 && (
        <div className="mb-4">
          <div className="relative h-2 rounded-full overflow-hidden"
            style={{ background: "var(--color-royal-border)" }}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${uploadProgress}%`,
                background: "var(--color-royal-gold)",
              }}
            />
          </div>
          <p className="text-xs text-center mt-2"
            style={{ color: "var(--color-royal-brown-mid)" }}>
            {uploadProgress}% uploading...
          </p>
        </div>
      )}

      {/* Upload Area */}
      <div
        className="relative border-2 border-dashed rounded-lg p-8 text-center transition hover:bg-gray-50 cursor-pointer group"
        style={{
          borderColor: error ? "#ef4444" : "var(--color-royal-border)",
          background: error ? "rgba(239, 68, 68, 0.05)" : "transparent",
        }}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          disabled={uploading}
          multiple={mode === "multiple"}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />

        <div>
          {uploading ? (
            <>
              <div
                className="text-3xl mb-2"
                style={{ color: "var(--color-royal-gold)" }}
              >
                ⏳
              </div>
              <p style={{ color: "var(--color-royal-brown)" }}>
                Uploading {mode === "multiple" ? "images" : "image"}...
              </p>
            </>
          ) : error ? (
            <>
              <FiAlertCircle
                size={32}
                className="mx-auto mb-2"
                style={{ color: "#ef4444" }}
              />
              <p style={{ color: "#ef4444" }} className="font-semibold">
                {error.includes("Cloudflare") ? "⚙️ " + error : error}
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "var(--color-royal-brown-mid)" }}
              >
                {error.includes("not configured") 
                  ? "Using development mode (base64)" 
                  : "Click to try again"}
              </p>
            </>
          ) : (
            <>
              <FiUpload
                size={32}
                className="mx-auto mb-2 group-hover:scale-110 transition"
                style={{ color: "var(--color-royal-gold)" }}
              />
              <p
                className="font-semibold"
                style={{ color: "var(--color-royal-brown)" }}
              >
                Click to upload {mode === "multiple" ? "images" : "image"}
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "var(--color-royal-brown-mid)" }}
              >
                {mode === "multiple" 
                  ? "JPEG, PNG, WebP • Max 10MB each • Select multiple files"
                  : "JPEG, PNG, WebP • Max 10MB"
                }
              </p>
            </>
          )}
        </div>
      </div>

      {/* Info */}
      <p className="text-xs mt-3" style={{ color: "var(--color-royal-brown-mid)" }}>
        💡 Images are uploaded to Cloudflare CDN for fast global delivery
      </p>
    </div>
  );
}
