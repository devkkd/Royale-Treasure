"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/AdminLayout";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiUserCheck,
  FiAlertCircle,
  FiCheckCircle,
  FiX,
} from "react-icons/fi";

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function AdminUsers() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const fetchAdmins = useCallback(async () => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    const res = await fetch("/api/admin/users", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (res.status === 401) {
      localStorage.removeItem("adminToken");
      router.push("/admin/login");
      return;
    }

    if (res.ok) {
      const data = await res.json();
      setAdmins(Array.isArray(data) ? data : []);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    const init = async () => {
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

        const listRes = await fetch("/api/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (listRes.ok && active) {
          const listData = await listRes.json();
          setAdmins(Array.isArray(listData) ? listData : []);
        }
      } catch (err) {
        console.error("Error loading admins:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    init();
    return () => {
      active = false;
    };
  }, [router]);

  const openCreateModal = () => {
    setFeedback(null);
    setEditingAdmin(null);
    setFormData(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditModal = (admin) => {
    setFeedback(null);
    setEditingAdmin(admin);
    setFormData({
      name: admin.name || "",
      email: admin.email || "",
      password: "",
      confirmPassword: "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAdmin(null);
    setFormData(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;
    const isEdit = Boolean(editingAdmin);

    if (!name) {
      setFeedback({ type: "error", text: "Admin name is required." });
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (!isEdit && password.length < 6) {
      setFeedback({
        type: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }
    if (password && password.length < 6) {
      setFeedback({
        type: "error",
        text: "New password must be at least 6 characters.",
      });
      return;
    }
    if (password && password !== formData.confirmPassword) {
      setFeedback({ type: "error", text: "Passwords do not match." });
      return;
    }

    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    setSaving(true);
    try {
      const url = isEdit
        ? `/api/admin/users/${editingAdmin.id}`
        : "/api/admin/users";
      const method = isEdit ? "PUT" : "POST";
      const payload = {
        name,
        email,
        ...(password ? { password } : {}),
      };

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.message || `Failed to save admin (${res.status})`,
        });
        return;
      }

      closeModal();
      setFeedback({
        type: "success",
        text: isEdit
          ? `Admin "${data.name}" updated.`
          : `Admin "${data.name}" created in MongoDB.`,
      });
      await fetchAdmins();
    } catch (err) {
      console.error("Save admin error:", err);
      setFeedback({ type: "error", text: "Network error while saving admin." });
    } finally {
      setSaving(false);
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
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.message || `Failed to delete admin (${res.status})`,
        });
        return;
      }

      setConfirmDeleteId(null);
      setFeedback({ type: "success", text: "Admin deleted successfully." });
      await fetchAdmins();
    } catch (err) {
      console.error("Delete admin error:", err);
      setFeedback({ type: "error", text: "Network error while deleting admin." });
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
          Loading admins...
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
              Admins Management
            </h1>
            <p style={{ color: "var(--color-royale-brown-mid)" }}>
              Create and manage admin accounts ({admins.length})
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition hover:opacity-90 shadow-lg"
            style={{ background: "var(--color-royale)" }}
          >
            <FiPlus size={20} />
            Create Admin
          </button>
        </div>

        {feedback && !showModal && (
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

        {/* Admins List */}
        <div className="grid grid-cols-1 gap-4">
          {admins.map((admin) => {
            const isSelf = Number(user?.id) === Number(admin.id);
            return (
              <div
                key={admin.id}
                className="rounded-lg p-6 border flex justify-between items-center gap-4"
                style={{
                  background: "var(--color-royale-cream)",
                  borderColor: "var(--color-royale-border)",
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <FiUserCheck
                      size={18}
                      style={{ color: "var(--color-royale-gold)" }}
                    />
                    <h3
                      className="text-lg font-bold truncate"
                      style={{ color: "var(--color-royale)" }}
                    >
                      {admin.name}
                    </h3>
                    {isSelf && (
                      <span
                        className="text-xs px-2 py-0.5 rounded font-semibold"
                        style={{
                          background: "var(--color-royale)",
                          color: "#fff",
                        }}
                      >
                        You
                      </span>
                    )}
                  </div>
                  <p
                    className="text-sm mt-1 truncate"
                    style={{ color: "var(--color-royale-brown-mid)" }}
                  >
                    {admin.email}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {confirmDeleteId === admin.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(admin.id)}
                        disabled={deletingId === admin.id}
                        className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition disabled:opacity-60"
                      >
                        {deletingId === admin.id ? "Deleting..." : "Confirm Delete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deletingId === admin.id}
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
                        onClick={() => openEditModal(admin)}
                        className="p-3 rounded-lg hover:bg-gray-200 transition"
                        title="Edit Admin"
                      >
                        <FiEdit2 size={18} style={{ color: "var(--color-royale)" }} />
                      </button>
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(admin.id)}
                          className="p-3 rounded-lg hover:bg-gray-200 transition"
                          title="Delete Admin"
                        >
                          <FiTrash2 size={18} style={{ color: "#ef4444" }} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Create / Edit Modal */}
        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0, 0, 0, 0.5)" }}
          >
            <div
              className="rounded-lg shadow-2xl max-w-md w-full border"
              style={{
                background: "var(--color-royale-cream)",
                borderColor: "var(--color-royale-border)",
              }}
            >
              <div
                className="flex justify-between items-center px-6 py-4 border-b"
                style={{ borderColor: "var(--color-royale-border)" }}
              >
                <h2
                  className="text-xl font-bold"
                  style={{ color: "var(--color-royale)" }}
                >
                  {editingAdmin ? "Edit Admin" : "Create New Admin"}
                </h2>
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="p-1.5 rounded hover:bg-gray-200 transition"
                >
                  <FiX size={20} style={{ color: "var(--color-royale)" }} />
                </button>
              </div>

              <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
                {feedback && (
                  <div
                    className="rounded border px-3 py-2 text-xs font-medium flex items-center gap-2"
                    style={{
                      background: "#fef2f2",
                      borderColor: "#fecaca",
                      color: "#991b1b",
                    }}
                  >
                    <FiAlertCircle size={15} />
                    {feedback.text}
                  </div>
                )}

                <div>
                  <label
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: "var(--color-royale-brown)" }}
                  >
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g., Padmini Kumari"
                    className="w-full px-3.5 py-2 rounded border bg-white focus:outline-none"
                    style={{ borderColor: "var(--color-royale-border)" }}
                    disabled={saving}
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: "var(--color-royale-brown)" }}
                  >
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="admin@royaletreasure.com"
                    className="w-full px-3.5 py-2 rounded border bg-white focus:outline-none"
                    style={{ borderColor: "var(--color-royale-border)" }}
                    disabled={saving}
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: "var(--color-royale-brown)" }}
                  >
                    {editingAdmin ? "New Password (leave blank to keep)" : "Password *"}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, password: e.target.value }))
                    }
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2 rounded border bg-white focus:outline-none"
                    style={{ borderColor: "var(--color-royale-border)" }}
                    disabled={saving}
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: "var(--color-royale-brown)" }}
                  >
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        confirmPassword: e.target.value,
                      }))
                    }
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2 rounded border bg-white focus:outline-none"
                    style={{ borderColor: "var(--color-royale-border)" }}
                    disabled={saving}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-2.5 rounded-lg font-bold text-white transition hover:opacity-90 disabled:opacity-60"
                    style={{ background: "var(--color-royale)" }}
                  >
                    {saving
                      ? "Saving..."
                      : editingAdmin
                      ? "Update Admin"
                      : "Create Admin"}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="flex-1 py-2.5 rounded-lg font-bold border transition hover:bg-gray-100"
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
        )}
      </div>
    </AdminLayout>
  );
}
