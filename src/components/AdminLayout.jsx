"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FiMenu, FiX, FiLogOut, FiHome, FiPackage, FiFileText, FiUsers } from "react-icons/fi";

export default function AdminLayout({ children, user }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    router.push("/admin/login");
  };

  const menuItems = [
    { label: "Dashboard", icon: FiHome, href: "/admin/dashboard" },
    { label: "Products", icon: FiPackage, href: "/admin/products" },
    // { label: "Blogs", icon: FiFileText, href: "/admin/blogs" },
    // { label: "Admins", icon: FiUsers, href: "/admin/users" },
    // { label: "Orders", icon: FiShoppingCart, href: "/admin/orders" },
    // { label: "Settings", icon: FiSettings, href: "/admin/settings" },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Fixed Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen ${sidebarOpen ? "w-64" : "w-20"
          } transition-all duration-300 border-r shadow-lg bg-white overflow-y-auto z-40`}
        style={{
          background: "var(--color-royale-cream)",
          borderColor: "var(--color-royale-border)",
        }}
      >
        <div className="p-6 flex items-center justify-between">
          {sidebarOpen && (
            <h1
              className="text-xl font-bold"
              style={{ color: "var(--color-royale)" }}
            >
              Admin
            </h1>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded hover:bg-gray-200 transition"
          >
            {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>

        <nav className="mt-8 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center px-6 py-3 transition hover:bg-gray-100"
                style={{
                  color: "var(--color-royale-brown)",
                }}
              >
                <Icon size={20} />
                {sidebarOpen && <span className="ml-4">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Logout - Fixed at bottom */}
        <div className="absolute bottom-6 left-0 right-0 px-6">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 rounded font-bold text-red-700 transition hover:opacity-90 flex items-center justify-center gap-2 hover:bg-red-50"
            style={{ borderColor: "var(--color-royale-border)" }}
          >
            <FiLogOut size={18} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area with margin */}
      <div
        className={`${sidebarOpen ? "ml-64" : "ml-20"
          } flex-1 flex flex-col h-screen transition-all duration-300`}
      >
        {/* Top Header */}
        <header
          className="border-b px-8 py-4 flex justify-between items-center bg-white"
          style={{
            background: "var(--color-royale-cream)",
            borderColor: "var(--color-royale-border)",
          }}
        >
          <h2
            className="text-2xl font-bold"
            style={{ color: "var(--color-royale)" }}
          >
            Royale Treasure Admin
          </h2>
          {user && (
            <div className="text-sm" style={{ color: "var(--color-royale-brown)" }}>
              Welcome, <strong>{user.name}</strong>
            </div>
          )}
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
