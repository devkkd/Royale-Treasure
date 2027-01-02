"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AdminLayout from "@/components/AdminLayout";
import BlogModal from "@/components/admin/BlogModal";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiAlertCircle,
  FiCheckCircle,
  FiExternalLink,
  FiFileText,
} from "react-icons/fi";

export default function AdminBlogsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingBlog, setEditingBlog] = useState(null);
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

      const blogsRes = await fetch("/api/admin/blogs", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      if (blogsRes.ok) {
        const data = await blogsRes.json();
        setBlogs(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error:", err);
      setFeedback({ type: "error", text: "Failed to load blog posts." });
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    verifyAndFetch();
  }, [verifyAndFetch]);

  const handleOpenModal = (blog = null) => {
    setFeedback(null);
    setConfirmDeleteId(null);
    if (blog) {
      setEditingBlog(blog);
      setEditingId(blog.id);
    } else {
      setEditingBlog(null);
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
    setEditingBlog(null);
  };

  const handleSubmit = async (formData) => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return false;
    }

    const isEdit = editingId !== null && editingId !== undefined;
    const method = isEdit ? "PUT" : "POST";
    const url = isEdit ? `/api/admin/blogs/${editingId}` : "/api/admin/blogs";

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
        const savedBlog = await res.json();
        setBlogs((prev) =>
          isEdit
            ? prev.map((b) => (b.id === savedBlog.id ? savedBlog : b))
            : [savedBlog, ...prev]
        );
        handleCloseModal();
        setFeedback({
          type: "success",
          text: isEdit
            ? `"${savedBlog.title}" updated successfully.`
            : `"${savedBlog.title}" published successfully.`,
        });
        await verifyAndFetch();
        return true;
      } else {
        const errData = await res.json().catch(() => ({}));
        setFeedback({
          type: "error",
          text: errData.message || `Failed to save blog (${res.status})`,
        });
        return false;
      }
    } catch (err) {
      console.error("Error:", err);
      setFeedback({ type: "error", text: "Network error while saving blog post." });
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
      const res = await fetch(`/api/admin/blogs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return;
      }

      if (res.ok) {
        setBlogs((prev) => prev.filter((b) => b.id !== id));
        setConfirmDeleteId(null);
        setFeedback({ type: "success", text: "Blog post deleted successfully." });
        await verifyAndFetch();
      } else {
        const errData = await res.json().catch(() => ({}));
        setFeedback({
          type: "error",
          text: errData.message || `Failed to delete blog (${res.status})`,
        });
      }
    } catch (err) {
      console.error("Error:", err);
      setFeedback({ type: "error", text: "Network error while deleting blog post." });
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
          <div className="text-lg">Loading blogs...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout user={user}>
      <div>
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: "var(--color-royale)" }}>
              Blog &amp; Journal Management
            </h1>
            <p style={{ color: "var(--color-royale-brown-mid)" }}>
              Manage editorial stories, SEO metadata &amp; JSON-LD schema ({blogs.length})
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/blog"
              target="_blank"
              className="flex items-center gap-2 px-4 py-3 rounded-lg font-semibold border transition hover:bg-gray-100 text-sm"
              style={{
                color: "var(--color-royale)",
                borderColor: "var(--color-royale-border)",
              }}
            >
              <FiExternalLink size={16} />
              View /blog
            </Link>
            <button
              type="button"
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition hover:opacity-90 shadow-lg"
              style={{ background: "var(--color-royale)" }}
            >
              <FiPlus size={20} />
              New Blog Post
            </button>
          </div>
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

        <BlogModal
          isOpen={showModal}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          initialData={editingBlog}
          isEditing={editingId !== null}
        />

        {blogs.length === 0 ? (
          <div
            className="rounded-lg p-12 border text-center"
            style={{
              background: "var(--color-royale-cream)",
              borderColor: "var(--color-royale-border)",
            }}
          >
            <FiFileText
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
              No blog posts yet
            </p>
            <p className="mb-6" style={{ color: "var(--color-royale-brown-mid)" }}>
              Create your first heritage journal article with custom SEO &amp; Schema.
            </p>
            <button
              type="button"
              onClick={() => handleOpenModal()}
              className="inline-flex items-center gap-2 px-6 py-2 rounded-lg font-bold text-white transition hover:opacity-90"
              style={{ background: "var(--color-royale)" }}
            >
              <FiPlus size={18} />
              Create First Post
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {blogs.map((blog) => (
              <div
                key={blog.id}
                className="rounded-lg p-6 border hover:shadow-lg transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                style={{
                  background: "var(--color-royale-cream)",
                  borderColor: "var(--color-royale-border)",
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h3
                      className="text-lg font-bold truncate"
                      style={{ color: "var(--color-royale)" }}
                    >
                      {blog.title}
                    </h3>
                    {blog.featured && <span className="text-base">⭐</span>}
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        blog.status === "draft"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {blog.status === "draft" ? "Draft" : "Published"}
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-stone-200 text-stone-700">
                      Schema: {blog.seo?.schema || "BlogPosting"}
                    </span>
                  </div>

                  <p className="text-sm truncate" style={{ color: "var(--color-royale-brown-mid)" }}>
                    {blog.category || "Heritage Journal"} • {blog.author || "Royale Treasure"} •{" "}
                    {blog.readTime || "3 min read"}
                  </p>
                  <p className="text-xs mt-1 line-clamp-1" style={{ color: "var(--color-royale-brown-mid)" }}>
                    {blog.excerpt || blog.seo?.metaDescription}
                  </p>
                  <p className="text-[11px] mt-1.5 text-stone-500 truncate">
                    SEO Title: {blog.seo?.metaTitle || blog.title} | Slug: /blog/{blog.slug}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {blog.status !== "draft" && (
                    <Link
                      href={`/blog/${blog.slug}`}
                      target="_blank"
                      className="p-3 rounded-lg hover:bg-gray-200 transition"
                      title="View Live"
                    >
                      <FiExternalLink size={17} style={{ color: "var(--color-royale-brown)" }} />
                    </Link>
                  )}

                  {confirmDeleteId === blog.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(blog.id)}
                        disabled={deletingId === blog.id}
                        className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition disabled:opacity-60"
                      >
                        {deletingId === blog.id ? "Deleting..." : "Confirm Delete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deletingId === blog.id}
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
                        onClick={() => handleOpenModal(blog)}
                        className="p-3 rounded-lg hover:bg-gray-200 transition"
                        title="Edit Blog & SEO"
                      >
                        <FiEdit2 size={18} style={{ color: "var(--color-royale)" }} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(blog.id)}
                        className="p-3 rounded-lg hover:bg-gray-200 transition"
                        title="Delete Blog"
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
