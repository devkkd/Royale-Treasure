"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/AdminLayout";
import DashboardContent from "@/components/admin/DashboardContent";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/admin/login");
        return;
      }

      try {
        const res = await fetch("/api/admin/verify", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          localStorage.removeItem("adminToken");
          router.push("/admin/login");
          return;
        }

        const data = await res.json();
        setUser(data.user);
      } catch (err) {
        setError("Failed to verify session");
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--background)" }}>
        <div style={{ color: "var(--color-royale)" }}>Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--background)" }}>
        <div style={{ color: "var(--color-royale)" }}>{error}</div>
      </div>
    );
  }

  return (
    <AdminLayout user={user}>
      <DashboardContent user={user} />
    </AdminLayout>
  );
}
