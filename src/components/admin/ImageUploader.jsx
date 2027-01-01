"use client";

import { useState } from "react";
import { FiUpload, FiCheck, FiAlertCircle, FiTrash2, FiPlus } from "react-icons/fi";

export default function ImageUploader({
  onImageUpload,
  currentImage,
  mode = "single", // "single" or "multiple"
  images = [],
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentImage || null);
  const [error, setError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [manualUrl, setManualUrl] = useState("");

  const uploadToLocalEndpoint = async (file, token) => {
    const localForm = new FormData();
    localForm.append("file", file);

    const localRes = await fetch("/api/upload/local", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: localForm,
    });

    if (!localRes.ok) {
      const errData = await localRes.json().catch(() => ({}));
      throw new Error(errData.error || "Local file upload failed");
    }

    const localData = await localRes.json();
    return localData.url;
  };

  const handleImageSelect = async (e) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const filesToUpload = mode === "single" ? [fileList[0]] : Array.from(fileList);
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
    setUploadProgress(5);

    try {
      const uploadedUrls = [];
      const token = localStorage.getItem("adminToken");

      for (let i = 0; i < filesToUpload.length; i++) {
        const file = filesToUpload[i];
        const progressEnd = Math.round(((i + 1) / filesToUpload.length) * 90);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!uploadRes.ok) {
          const data = await uploadRes.json().catch(() => ({}));
          throw new Error(data.error || "Failed to initialize upload");
        }

        const { uploadUrl, isLocalMode, accountHash } = await uploadRes.json();

        if (isLocalMode) {
          const localUrl = await uploadToLocalEndpoint(file, token);
          uploadedUrls.push(localUrl);
          setUploadProgress(progressEnd);
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);

        const cfRes = await fetch(uploadUrl, {
          method: "POST",
          body: formData,
        });

        if (!cfRes.ok) {
          const localUrl = await uploadToLocalEndpoint(file, token);
          uploadedUrls.push(localUrl);
          setUploadProgress(progressEnd);
          continue;
        }

        const result = await cfRes.json();
        const imageId = result.result?.id || result.id;
        const imageUrl = `https://imagedelivery.net/${accountHash}/${imageId}/content`;

        uploadedUrls.push(imageUrl);
        setUploadProgress(progressEnd);
      }

      if (mode === "single") {
        const firstUrl = uploadedUrls[0] || "";
        setPreview(firstUrl);
        onImageUpload(firstUrl);
      } else {
        onImageUpload([...(images || []), ...uploadedUrls]);
      }

      setUploadProgress(100);
      setTimeout(() => setUploadProgress(0), 800);
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.message || "Upload failed. Please try again.");
      setUploadProgress(0);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;

    if (mode === "single") {
      setPreview(trimmed);
      onImageUpload(trimmed);
    } else {
      onImageUpload([...(images || []), trimmed]);
    }
    setManualUrl("");
    setError("");
  };

  return (
    <div>
      <label
        className="block text-sm font-semibold mb-3"
        style={{ color: "var(--color-royale-brown)" }}
      >
        Product {mode === "single" ? "Image" : "Images"}
        {mode === "multiple" && <span className="text-xs font-normal ml-1">(Multiple)</span>}
      </label>

      {/* Multiple Images Gallery */}
      {mode === "multiple" && images && images.length > 0 && (
        <div className="mb-4">
          <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
            {images.map((img, idx) => (
              <div
                key={`${img}-${idx}`}
                className="relative group rounded-lg overflow-hidden border-2"
                style={{ borderColor: "var(--color-royale-gold)" }}
              >
                <img
                  src={img}
                  alt={`Product image ${idx + 1}`}
                  className="w-full h-24 object-cover"
                />
                {idx === 0 && (
                  <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                    Cover
                  </span>
                )}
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
          <p className="text-xs mt-2" style={{ color: "var(--color-royale-brown-mid)" }}>
            {images.length} image{images.length !== 1 ? "s" : ""} selected (first image is used as cover)
          </p>
        </div>
      )}

      {/* Image Preview (Single Mode) */}
      {mode === "single" && preview && (
        <div
          className="relative mb-4 rounded-lg overflow-hidden border-2"
          style={{ borderColor: "var(--color-royale-gold)" }}
        >
          <img src={preview} alt="Preview" className="w-full h-48 object-cover" />
          <div className="absolute top-2 right-2 bg-green-500 text-white p-2 rounded-full">
            <FiCheck size={20} />
          </div>
        </div>
      )}

      {/* Upload Progress */}
      {uploading && uploadProgress > 0 && (
        <div className="mb-4">
          <div
            className="relative h-2 rounded-full overflow-hidden"
            style={{ background: "var(--color-royale-border)" }}
          >
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${uploadProgress}%`,
                background: "var(--color-royale-gold)",
              }}
            />
          </div>
          <p className="text-xs text-center mt-2" style={{ color: "var(--color-royale-brown-mid)" }}>
            {uploadProgress}% uploading...
          </p>
        </div>
      )}

      {/* Upload Area */}
      <div
        className="relative border-2 border-dashed rounded-lg p-6 text-center transition hover:bg-gray-50 cursor-pointer group"
        style={{
          borderColor: error ? "#ef4444" : "var(--color-royale-border)",
          background: error ? "rgba(239, 68, 68, 0.05)" : "transparent",
        }}
      >
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageSelect}
          disabled={uploading}
          multiple={mode === "multiple"}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />

        <div>
          {uploading ? (
            <>
              <div className="text-3xl mb-2" style={{ color: "var(--color-royale-gold)" }}>
                ⏳
              </div>
              <p style={{ color: "var(--color-royale-brown)" }}>
                Uploading {mode === "multiple" ? "images" : "image"}...
              </p>
            </>
          ) : error ? (
            <>
              <FiAlertCircle size={32} className="mx-auto mb-2" style={{ color: "#ef4444" }} />
              <p style={{ color: "#ef4444" }} className="font-semibold">
                {error}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--color-royale-brown-mid)" }}>
                Click to try again
              </p>
            </>
          ) : (
            <>
              <FiUpload
                size={28}
                className="mx-auto mb-2 group-hover:scale-110 transition"
                style={{ color: "var(--color-royale-gold)" }}
              />
              <p className="font-semibold" style={{ color: "var(--color-royale-brown)" }}>
                Click to upload {mode === "multiple" ? "images" : "image"}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--color-royale-brown-mid)" }}>
                {mode === "multiple"
                  ? "JPEG, PNG, WebP • Max 10MB each • Select multiple files"
                  : "JPEG, PNG, WebP • Max 10MB"}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Optional Manual URL Input */}
      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={manualUrl}
          onChange={(e) => setManualUrl(e.target.value)}
          placeholder="Or paste image path/URL (e.g. /images/products/1.png)"
          className="flex-1 px-3 py-2 text-xs rounded border focus:outline-none"
          style={{ borderColor: "var(--color-royale-border)" }}
          disabled={uploading}
        />
        <button
          type="button"
          onClick={handleAddManualUrl}
          disabled={uploading || !manualUrl.trim()}
          className="inline-flex items-center gap-1 px-3 py-2 rounded text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          style={{ background: "var(--color-royale)" }}
        >
          <FiPlus size={14} />
          Add URL
        </button>
      </div>
    </div>
  );
}
