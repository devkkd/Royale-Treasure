// SEO Utilities for generating meta tags and schema markup

/**
 * Generate meta tags object for a product
 * @param {Object} product - Product object with optional seo field
 * @returns {Object} Meta tags for Next.js metadata
 */
export function getProductMetadata(product) {
  if (!product) return {};

  const seo = product.seo || {};
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://royaleetreasure.com";
  const productUrl = `${baseUrl}/shop-heritage/${product.slug}`;

  // Use SEO fields if provided, otherwise generate from product data
  const metaTitle = seo.metaTitle || `${product.name || product.title} - royalee Treasure`;
  const metaDescription = seo.metaDescription || `${product.tagline || product.description?.substring(0, 100) || "Heritage piece"} - royalee Treasure`;
  const keywords = seo.keywords || `${product.category}, ${product.subcategory}, heritage, antique`.toLowerCase();

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: keywords,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      type: "website",
      url: productUrl,
      images: [
        {
          url: product.mainImage || product.images?.[0] || "/logo.png",
          width: 1200,
          height: 630,
          alt: product.name || product.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: [product.mainImage || product.images?.[0] || "/logo.png"],
    },
  };
}

/**
 * Generate Product JSON-LD schema
 * @param {Object} product - Product object
 * @returns {Object} JSON-LD schema for product
 */
export function getProductSchema(product) {
  if (!product) return null;

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://royaleetreasure.com";
  const productUrl = `${baseUrl}/shop-heritage/${product.slug}`;
  const image = product.mainImage || product.images?.[0];

  // Get price info
  let priceStr = "Contact for price";
  if (product.price) {
    priceStr = product.price;
  } else if (product.priceRange) {
    priceStr = `${product.priceRange.min} - ${product.priceRange.max}`;
  }

  return {
    "@context": "https://schema.org/",
    "@type": product.seo?.schema || "Product",
    name: product.name || product.title,
    description: product.tagline || product.description?.substring(0, 160),
    image: image,
    brand: {
      "@type": "Brand",
      name: "royalee Treasure",
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: product.priceRange?.currency || "INR",
      price: product.priceRange?.min || "Contact for price",
      priceValidUntil: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
      availability: `https://schema.org/${product.status === "in-stock"
          ? "InStock"
          : product.status === "low-stock"
            ? "LimitedAvailability"
            : "OutOfStock"
        }`,
      seller: {
        "@type": "Organization",
        name: "royalee Treasure",
      },
    },
    ...(product.material && { material: product.material }),
    ...(product.origin && { countryOfOrigin: product.origin }),
    ...(product.condition && { condition: product.condition }),
  };
}

/**
 * Generate script tag for JSON-LD schema
 * @param {Object} schema - Schema object
 * @returns {string} JSON-LD script content
 */
export function generateSchemaScript(schema) {
  if (!schema) return null;
  return JSON.stringify(schema);
}
