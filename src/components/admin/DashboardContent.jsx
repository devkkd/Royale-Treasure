"use client";

import { useState, useEffect } from "react";
import { FiPackage, FiAlertCircle, FiCheckCircle, FiFileText } from "react-icons/fi";

export default function DashboardContent({ user }) {
  const [products, setProducts] = useState([]);
  const [blogsCount, setBlogsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        const token = localStorage.getItem("adminToken");
        const [prodRes, blogRes] = await Promise.all([
          fetch("/api/admin/products", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("/api/admin/blogs", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (prodRes.ok && active) {
          const data = await prodRes.json();
          setProducts(Array.isArray(data) ? data : []);
        }
        if (blogRes.ok && active) {
          const blogsData = await blogRes.json();
          setBlogsCount(Array.isArray(blogsData) ? blogsData.length : 0);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1
          className="text-3xl font-bold mb-2"
          style={{ color: "var(--color-royale)" }}
        >
          Dashboard
        </h1>
        <p style={{ color: "var(--color-royale-brown-mid)" }}>
          Welcome back! Here&apos;s an overview of your products.
        </p>
      </div>

      {/* Products Status */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <FiPackage size={24} style={{ color: "var(--color-royale)" }} />
          <h2
            className="text-2xl font-bold"
            style={{ color: "var(--color-royale)" }}
          >
            Product Status
          </h2>
        </div>

        {loading ? (
          <div style={{ color: "var(--color-royale-brown)" }}>Loading products...</div>
        ) : products.length === 0 ? (
          <div
            className="rounded-lg p-6 border text-center"
          // style={{
          //   background: "var(--color-royale-cream)",
          //   borderColor: "var(--color-royale-border)",
          // }}
          >
            <FiPackage
              size={40}
              style={{
                color: "var(--color-royale-gold)",
                margin: "0 auto 10px",
              }}
            />
            <p style={{ color: "var(--color-royale-brown)" }}>
              No products available yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {products.map((product) => (
              <ProductStatusCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="mt-12">
        <h2
          className="text-2xl font-bold mb-6"
          style={{ color: "var(--color-royale)" }}
        >
          Quick Stats
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Total Products"
            value={products.length}
            icon={FiPackage}
          />
          <StatCard
            title="In Stock"
            value={products.filter((p) => p.status === "in-stock").length}
            icon={FiCheckCircle}
          />
          <StatCard
            title="Out of Stock"
            value={products.filter((p) => p.status === "out-of-stock").length}
            icon={FiAlertCircle}
          />
          <StatCard
            title="Blog Posts"
            value={blogsCount}
            icon={FiFileText}
          />
        </div>
      </div>
    </div>
  );
}

function ProductStatusCard({ product }) {
  const statusConfig = {
    "in-stock": {
      label: "In Stock",
      color: "#22c55e",
      icon: FiCheckCircle,
    },
    "out-of-stock": {
      label: "Out of Stock",
      color: "#ef4444",
      icon: FiAlertCircle,
    },
    "low-stock": {
      label: "Low Stock",
      color: "#f59e0b",
      icon: FiAlertCircle,
    },
  };

  const config = statusConfig[product.status] || statusConfig["out-of-stock"];
  const StatusIcon = config.icon;

  return (
    <div
      className="rounded-lg p-6 border hover:shadow-lg transition"
    // style={{
    //   background: "var(--color-royale-cream)",
    //   borderColor: "var(--color-royale-border)",
    // }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3
            className="text-lg font-bold mb-2"
            style={{ color: "var(--color-royale)" }}
          >
            {product.name}
          </h3>
          <p
            className="text-sm mb-3"
            style={{ color: "var(--color-royale-brown-mid)" }}
          >
            {product.description || "No description"}
          </p>
          <div className="text-sm" style={{ color: "var(--color-royale-brown)" }}>
            <p>Category: {product.category || "Heritage Collection"}</p>
            {product.origin ? <p>Origin: {product.origin}</p> : null}
          </div>
        </div>

        <div className="flex items-center gap-3 ml-6">
          <StatusIcon size={24} style={{ color: config.color }} />
          <div className="text-center">
            <div
              className="inline-block px-4 py-2 rounded font-bold text-black"
            // style={{ background: config.color }}
            >
              {config.label}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon }) {
  return (
    <div
      className="rounded-lg p-6 border shadow-md hover:shadow-lg transition"
      style={{
        background: "var(--color-royale-cream)",
        borderColor: "var(--color-royale-border)",
      }}
    >
      <div className="flex justify-between items-start mb-4">
        <h3
          className="text-sm font-semibold"
          style={{ color: "var(--color-royale-brown)" }}
        >
          {title}
        </h3>
        <Icon size={24} style={{ color: "var(--color-royale-gold)" }} />
      </div>
      <p
        className="text-3xl font-bold"
        style={{ color: "var(--color-royale)" }}
      >
        {value}
      </p>
    </div>
  );
}
