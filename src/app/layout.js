import "./globals.css";
import ClientWrapper from "@/components/ClientWrapper";
import { BRAND_NAME, SITE_URL, buildPageMetadata } from "@/lib/seo";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  ...buildPageMetadata({
    title: `${BRAND_NAME} | Luxury Heritage Interiors & Restoration in Jaipur`,
    description:
      "Turnkey heritage interiors, fort restoration and bespoke artefacts for hotels, resorts and private homes in Jaipur and across India.",
    path: "/",
  }),
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cedarville+Cursive&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{
          minHeight: "100vh",
          fontFamily: "'Times New Roman', Times, serif",
        }}
      >
        <ClientWrapper>
          {children}
        </ClientWrapper>
      </body>
    </html>
  );
}
