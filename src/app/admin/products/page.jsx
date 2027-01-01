"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/AdminLayout";
import ProductModal from "@/components/admin/ProductModal";
import { FiPlus, FiEdit2, FiTrash2, FiAlertCircle, FiCheckCircle } from "react-icons/fi";

export default function AdminProducts() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const verifyAndFetch = useCallback(async () => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    try {
      const verifyRes = await fetch("/api/admin/verify", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      if (!verifyRes.ok) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return;
      }

      const userData = await verifyRes.json();
      setUser(userData.user);

      const productsRes = await fetch("/api/admin/products", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      if (productsRes.ok) {
        const data = await productsRes.json();
        setProducts(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error:", err);
      setFeedback({ type: "error", text: "Failed to load products." });
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    const loadInitial = async () => {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        router.push("/admin/login");
        return;
      }

      try {
        const verifyRes = await fetch("/api/admin/verify", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (!verifyRes.ok) {
          localStorage.removeItem("adminToken");
          router.push("/admin/login");
          return;
        }

        const userData = await verifyRes.json();
        if (!active) return;
        setUser(userData.user);

        const productsRes = await fetch("/api/admin/products", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (productsRes.ok && active) {
          const data = await productsRes.json();
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadInitial();
    return () => {
      active = false;
    };
  }, [router]);

  const handleOpenModal = (product = null) => {
    setFeedback(null);
    setConfirmDeleteId(null);
    if (product) {
      setEditingProduct(product);
      setEditingId(product.id);
    } else {
      setEditingProduct(null);
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
    setEditingProduct(null);
  };

  const handleSubmit = async (formData) => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return false;
    }

    const isEdit = editingId !== null && editingId !== undefined;
    const method = isEdit ? "PUT" : "POST";
    const url = isEdit
      ? `/api/admin/products/${editingId}`
      : "/api/admin/products";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return false;
      }

      if (res.ok) {
        const savedProduct = await res.json();
        setProducts((prev) =>
          isEdit
            ? prev.map((p) => (p.id === savedProduct.id ? savedProduct : p))
            : [...prev, savedProduct]
        );
        handleCloseModal();
        setFeedback({
          type: "success",
          text: isEdit
            ? `"${savedProduct.name}" updated successfully.`
            : `"${savedProduct.name}" created successfully.`,
        });
        await verifyAndFetch();
        return true;
      } else {
        const errData = await res.json().catch(() => ({}));
        setFeedback({
          type: "error",
          text: errData.message || `Failed to save product (${res.status})`,
        });
        return false;
      }
    } catch (err) {
      console.error("Error:", err);
      setFeedback({ type: "error", text: "Network error while saving product." });
      return false;
    }
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    setDeletingId(id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return;
      }

      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setConfirmDeleteId(null);
        setFeedback({ type: "success", text: "Product deleted successfully." });
        await verifyAndFetch();
      } else {
        const errData = await res.json().catch(() => ({}));
        setFeedback({
          type: "error",
          text: errData.message || `Failed to delete product (${res.status})`,
        });
      }
    } catch (err) {
      console.error("Error:", err);
      setFeedback({ type: "error", text: "Network error while deleting product." });
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <AdminLayout user={user}>
        <div
          className="flex items-center justify-center h-64"
          style={{ color: "var(--color-royale)" }}
        >
          <div className="text-lg">Loading...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout user={user}>
      <div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1
              className="text-3xl font-bold"
              style={{ color: "var(--color-royale)" }}
            >
              Products Management
            </h1>
            <p style={{ color: "var(--color-royale-brown-mid)" }}>
              Manage your heritage collection products ({products.length})
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition hover:opacity-90 shadow-lg"
            style={{ background: "var(--color-royale)" }}
          >
            <FiPlus size={20} />
            Add Product
          </button>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className="mb-6 flex items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium"
            style={{
              background: feedback.type === "error" ? "#fef2f2" : "#f0fdf4",
              borderColor: feedback.type === "error" ? "#fecaca" : "#bbf7d0",
              color: feedback.type === "error" ? "#991b1b" : "#166534",
            }}
          >
            <span className="flex items-center gap-2">
              {feedback.type === "error" ? (
                <FiAlertCircle size={18} />
              ) : (
                <FiCheckCircle size={18} />
              )}
              {feedback.text}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs underline opacity-75 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Product Modal */}
        <ProductModal
          isOpen={showModal}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          initialData={editingProduct}
          isEditing={editingId !== null}
        />

        {/* Products List */}
        {products.length === 0 ? (
          <div
            className="rounded-lg p-12 border text-center"
            style={{
              background: "var(--color-royale-cream)",
              borderColor: "var(--color-royale-border)",
            }}
          >
            <FiPlus
              size={48}
              style={{
                color: "var(--color-royale-gold)",
                margin: "0 auto 15px",
              }}
            />
            <p
              className="text-lg font-semibold mb-4"
              style={{ color: "var(--color-royale-brown)" }}
            >
              No products yet
            </p>
            <p
              className="mb-6"
              style={{ color: "var(--color-royale-brown-mid)" }}
            >
              Create your first product to get started!
            </p>
            <button
              type="button"
              onClick={() => handleOpenModal()}
              className="inline-flex items-center gap-2 px-6 py-2 rounded-lg font-bold text-white transition hover:opacity-90"
              style={{ background: "var(--color-royale)" }}
            >
              <FiPlus size={18} />
              Create First Product
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-lg p-6 border hover:shadow-lg transition flex justify-between items-start md:items-center gap-4"
                style={{
                  background: "var(--color-royale-cream)",
                  borderColor: "var(--color-royale-border)",
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3
                      className="text-lg font-bold truncate"
                      style={{ color: "var(--color-royale)" }}
                    >
                      {product.name}
                    </h3>
                    {product.featured && <span className="text-xl">⭐</span>}
                  </div>
                  <p
                    className="text-sm truncate"
                    style={{ color: "var(--color-royale-brown-mid)" }}
                  >
                    {product.category || "Heritage Collection"} •{" "}
                    {product.price ||
                      (product.priceRange?.min
                        ? `₹${Number(product.priceRange.min).toLocaleString("en-IN")} - ₹${Number(
                          product.priceRange.max || product.priceRange.min
                        ).toLocaleString("en-IN")}`
                        : "Price TBD")}
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: "var(--color-royale-brown-mid)" }}
                  >
                    {product.tagline || product.description?.substring(0, 50)}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {confirmDeleteId === product.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
                        disabled={deletingId === product.id}
                        className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition disabled:opacity-60"
                      >
                        {deletingId === product.id ? "Deleting..." : "Confirm Delete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deletingId === product.id}
                        className="px-3 py-2 rounded-lg border text-xs font-semibold hover:bg-gray-100 transition"
                        style={{
                          color: "var(--color-royale-brown)",
                          borderColor: "var(--color-royale-border)",
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenModal(product)}
                        className="p-3 rounded-lg hover:bg-gray-200 transition"
                        title="Edit"
                      >
                        <FiEdit2 size={18} style={{ color: "var(--color-royale)" }} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        className="p-3 rounded-lg hover:bg-gray-200 transition"
                        title="Delete"
                      >
                        <FiTrash2 size={18} style={{ color: "#ef4444" }} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
