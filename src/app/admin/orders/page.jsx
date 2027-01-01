"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/AdminLayout";

export default function AdminOrders() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [router]);

  if (loading) return <div>Loading...</div>;

  return (
    <AdminLayout user={user}>
      <div>
        <h1 className="text-3xl font-bold mb-8" style={{ color: "var(--color-royale)" }}>
          Orders Management
        </h1>
        <div
          className="rounded-lg p-6 border"
          style={{
            background: "var(--color-royale-cream)",
            borderColor: "var(--color-royale-border)",
          }}
        >
          <p style={{ color: "var(--color-royale-brown)" }}>
            Orders management coming soon...
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
