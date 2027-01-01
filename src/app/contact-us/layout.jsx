import { buildPageMetadata, getLocalBusinessSchema } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Visit Our Jaipur Heritage Showroom | Royale Treasure",
  description:
    "Visit our showroom at 5 Jacob Road, Civil Lines, Jaipur. Open Monday to Saturday, 10 am to 7 pm. Call or email our team, with replies in 24 hours.",
  path: "/contact-us",
  keywords:
    "royale treasure showroom jaipur, 5 jacob road civil lines jaipur, heritage design studio contact",
});

export default function ContactLayout({ children }) {
  const localBusinessSchema = getLocalBusinessSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      {children}
    </>
  );
}
