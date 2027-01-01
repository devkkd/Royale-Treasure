import "../globals.css";

export const metadata = {
  title: "Royale Treasure Admin",
  description: "Admin Panel",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }) {
  return (
    <>
      {/* Admin layout WITHOUT ClientWrapper (no header/footer) */}
      {children}
    </>
  );
}
