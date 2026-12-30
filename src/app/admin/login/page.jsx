"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        setLoading(false);
        return;
      }

      // Store token
      localStorage.setItem("adminToken", data.token);
      router.push("/admin/dashboard");
    } catch (err) {
      setError("Server error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      // style={{ background: "var(--background)" }}
      >
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: "url('/images/backgroud.png')",
          backgroundAttachment: "fixed",
        }}
      />

      <div className="relative z-10 w-full max-w-lg top-10">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <h1
            className="text-4xl font-bold mb-2"
            style={{ color: "var(--color-royal)" }}
          >
            Admin
          </h1>
          <p className="text-sm" style={{ color: "var(--color-royal-brown-mid)" }}>
            Royal Treasure Administration
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-lg p-8 shadow-2xl border"
          style={{
            background: "var(--color-royal-cream)",
            borderColor: "var(--color-royal-border)",
          }}
        >
          <h2
            className="text-2xl font-bold mb-6"
            style={{ color: "var(--color-royal)" }}
          >
            Login
          </h2>

          {error && (
            <div
              className="mb-4 p-3 rounded text-sm"
              style={{
                background: "#fee",
                borderLeft: "4px solid var(--color-royal)",
                color: "var(--color-royal)",
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royal-brown)" }}
              >
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@royaltreasure.com"
                className="w-full px-4 py-3 rounded border focus:outline-none transition"
                style={{
                  borderColor: "var(--color-royal-border)",
                  color: "var(--color-royal-brown)",
                }}
                required
              />
            </div>

            {/* Password */}
            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: "var(--color-royal-brown)" }}
              >
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded border focus:outline-none transition"
                style={{
                  borderColor: "var(--color-royal-border)",
                  color: "var(--color-royal-brown)",
                }}
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded font-bold text-white transition duration-200 hover:opacity-90 disabled:opacity-70"
              style={{
                background: "var(--color-royal)",
              }}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {/* Footer */}
          <p className="text-xs text-center mt-6"
            style={{ color: "var(--color-royal-brown-mid)" }}>
            © 2026 Royal Treasure. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
