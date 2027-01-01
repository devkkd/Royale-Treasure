// Centralized SEO Utilities: metadata, canonicals, Open Graph, and JSON-LD schemas

export const SITE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.royaletreasure.com"
).replace(/\/+$/, "");

export const BRAND_NAME = "Royale Treasure";
export const DEFAULT_OG_IMAGE = "/logo.png";

export function toAbsoluteUrl(pathOrUrl = "/") {
  if (!pathOrUrl) return SITE_URL;
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith("data:")) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${cleanPath}`;
}

/**
 * Build consistent Next.js metadata with canonical URL, Open Graph, and Twitter tags.
 */
export function buildPageMetadata({
  title,
  description,
  path = "/",
  keywords,
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
}) {
  const canonicalUrl = toAbsoluteUrl(path);
  const ogImageUrl = toAbsoluteUrl(image);

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: BRAND_NAME,
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

/**
 * Generate meta tags object for a product
 */
export function getProductMetadata(product) {
  if (!product) return {};

  const seo = product.seo || {};
  const productName = product.name || product.title || "Heritage Piece";
  const productPath = `/shop-heritage/${product.slug}`;
  const imagePath = product.mainImage || product.images?.[0] || DEFAULT_OG_IMAGE;

  const metaTitle = seo.metaTitle || `${productName} | ${BRAND_NAME}`;
  const metaDescription =
    seo.metaDescription ||
    `${product.tagline || product.description?.substring(0, 110) || "Curated heritage piece"} — ${BRAND_NAME}, Jaipur.`;
  const keywords =
    seo.keywords ||
    [product.category, product.subcategory, "heritage furniture", "antiques", "Jaipur", BRAND_NAME]
      .filter(Boolean)
      .join(", ")
      .toLowerCase();

  return buildPageMetadata({
    title: metaTitle,
    description: metaDescription,
    path: productPath,
    keywords,
    image: imagePath,
  });
}

function mapSchemaCondition(condition) {
  const normalized = String(condition || "").toLowerCase().trim();
  if (normalized === "new") return "https://schema.org/NewCondition";
  if (normalized === "restored" || normalized === "refurbished") {
    return "https://schema.org/RefurbishedCondition";
  }
  return "https://schema.org/UsedCondition";
}

function isConfirmedValue(value) {
  if (!value || typeof value !== "string") return false;
  const lower = value.trim().toLowerCase();
  return (
    lower.length > 0 &&
    !lower.includes("to be confirmed") &&
    !lower.includes("to be identified")
  );
}

/**
 * Generate valid Product JSON-LD schema
 */
export function getProductSchema(product) {
  if (!product) return null;

  const productUrl = toAbsoluteUrl(`/shop-heritage/${product.slug}`);
  const rawImages = [
    ...(Array.isArray(product.images) ? product.images : []),
    product.mainImage,
  ].filter(Boolean);
  const uniqueImages = [...new Set(rawImages)].map((img) => toAbsoluteUrl(img));

  const availability = `https://schema.org/${
    product.status === "in-stock"
      ? "InStock"
      : product.status === "low-stock"
      ? "LimitedAvailability"
      : "OutOfStock"
  }`;

  const itemCondition = mapSchemaCondition(product.condition);
  const currency = product.priceRange?.currency || "INR";
  const minPrice = Number(product.priceRange?.min);
  const maxPrice = Number(product.priceRange?.max);
  const validMin = Number.isFinite(minPrice) && minPrice > 0;
  const validMax = Number.isFinite(maxPrice) && maxPrice > 0;

  let offers;
  if (validMin && validMax && maxPrice > minPrice) {
    offers = {
      "@type": "AggregateOffer",
      url: productUrl,
      priceCurrency: currency,
      lowPrice: minPrice,
      highPrice: maxPrice,
      offerCount: 1,
      availability,
      itemCondition,
      seller: {
        "@type": "Organization",
        name: BRAND_NAME,
      },
    };
  } else {
    offers = {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: currency,
      ...(validMin ? { price: minPrice } : validMax ? { price: maxPrice } : {}),
      availability,
      itemCondition,
      seller: {
        "@type": "Organization",
        name: BRAND_NAME,
      },
    };
  }

  return {
    "@context": "https://schema.org/",
    "@type": product.seo?.schema || "Product",
    name: product.name || product.title,
    description:
      product.seo?.metaDescription ||
      product.tagline ||
      product.description?.substring(0, 160),
    url: productUrl,
    ...(uniqueImages.length > 0 ? { image: uniqueImages } : {}),
    brand: {
      "@type": "Brand",
      name: BRAND_NAME,
    },
    ...(product.category ? { category: product.category } : {}),
    ...(isConfirmedValue(product.material) ? { material: product.material } : {}),
    ...(isConfirmedValue(product.origin) ? { countryOfOrigin: product.origin } : {}),
    offers,
  };
}

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_NAME,
    url: SITE_URL,
    logo: toAbsoluteUrl("/logo.png"),
    email: "theroyaleindia@gmail.com",
    telephone: ["+91-9829065354", "+91-9413345495", "+91-141-4035354"],
    founders: [
      { "@type": "Person", name: "Vikramaditya Singh Bijoliya" },
      { "@type": "Person", name: "Padmini Kumari" },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "5 Jacob Road, Civil Lines",
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      postalCode: "302006",
      addressCountry: "IN",
    },
  };
}

export function getLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: BRAND_NAME,
    url: SITE_URL,
    image: toAbsoluteUrl("/logo.png"),
    logo: toAbsoluteUrl("/logo.png"),
    description:
      "Jaipur-based luxury heritage interior design, architectural & fort restoration, hotel conversion, and curated antique & artefact house.",
    email: "theroyaleindia@gmail.com",
    telephone: "+91-9829065354",
    priceRange: "₹₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: "5 Jacob Road, Civil Lines",
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      postalCode: "302006",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 26.9124,
      longitude: 75.7873,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "10:00",
        closes: "19:00",
      },
    ],
  };
}

export function getServiceSchema({ name, description, path }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: toAbsoluteUrl(path),
    serviceType: name,
    areaServed: {
      "@type": "Place",
      name: "Jaipur, Rajasthan, India and International",
    },
    provider: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: SITE_URL,
    },
  };
}

export function generateSchemaScript(schema) {
  if (!schema) return null;
  return JSON.stringify(schema);
}
