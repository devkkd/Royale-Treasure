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
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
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
      type,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
      ...(type === "article" && authors ? { authors } : {}),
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

function truncateText(text = "", maxLen = 160) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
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
    !lower.includes("to be identified") &&
    !lower.includes("customisable on enquiry")
  );
}

/**
 * Generate valid Product JSON-LD schema automatically from any product object
 */
export function getProductSchema(product) {
  if (!product) return null;

  const productName = product.name || product.title || "Heritage Piece";
  const slug =
    product.slug ||
    productName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

  const productUrl = toAbsoluteUrl(`/shop-heritage/${slug}`);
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

  const offers = {
    "@type": "Offer",
    url: productUrl,
    availability,
    itemCondition,
    seller: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: SITE_URL,
    },
  };

  const additionalProperty = [];
  if (isConfirmedValue(product.period)) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Period",
      value: product.period.trim(),
    });
  }
  const dims = product.dimensions || {};
  const dimText = [dims.length, dims.width, dims.height]
    .filter((v) => isConfirmedValue(v))
    .join(" × ");
  if (dimText) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Dimensions",
      value: dimText,
    });
  }

  const schemaDesc =
    product.seo?.metaDescription?.trim() ||
    truncateText(product.tagline || product.description || productName, 160);

  return {
    "@context": "https://schema.org/",
    "@type": product.seo?.schema || "Product",
    name: productName,
    sku: `RT-${product.id || slug}`,
    description: schemaDesc,
    url: productUrl,
    ...(uniqueImages.length > 0 ? { image: uniqueImages } : {}),
    brand: {
      "@type": "Brand",
      name: BRAND_NAME,
    },
    ...(product.category ? { category: product.category } : {}),
    ...(isConfirmedValue(product.material) ? { material: product.material.trim() } : {}),
    ...(isConfirmedValue(product.origin)
      ? { countryOfOrigin: product.origin.trim() }
      : {}),
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
    offers,
  };
}

/**
 * Automatically build SEO metadata + JSON-LD schema for a product,
 * preserving any custom user-provided values while filling blanks automatically.
 */
export function buildAutoProductSeo(product = {}) {
  const name = (product.name || product.title || "Heritage Piece").trim();
  const category = (product.category || "Heritage Collection").trim();
  const tagline = (product.tagline || "").trim();
  const description = (product.description || "").trim();
  const existingSeo = product.seo || {};

  const autoTitle =
    name.length + BRAND_NAME.length + 3 <= 60
      ? `${name} | ${BRAND_NAME}`
      : truncateText(name, 60);

  const rawDesc =
    tagline && description
      ? `${tagline}. ${description} Curated in Jaipur by ${BRAND_NAME}.`
      : description
      ? `${description} Curated in Jaipur by ${BRAND_NAME}.`
      : tagline
      ? `${tagline}. Curated in Jaipur by ${BRAND_NAME}.`
      : `Discover ${name} from ${BRAND_NAME} in Jaipur. Enquire for bespoke curation and delivery.`;
  const autoDescription = truncateText(rawDesc, 160);

  const keywordParts = [
    name,
    ...category.split("|").map((s) => s.trim()),
    product.subcategory,
    isConfirmedValue(product.material) ? product.material : "",
    isConfirmedValue(product.origin) ? product.origin : "",
    "heritage furniture",
    "antiques jaipur",
    BRAND_NAME,
  ]
    .map((k) => String(k || "").trim().toLowerCase())
    .filter(Boolean);
  const autoKeywords = [...new Set(keywordParts)].join(", ");

  const seo = {
    metaTitle: existingSeo.metaTitle?.trim() || autoTitle,
    metaDescription: existingSeo.metaDescription?.trim() || autoDescription,
    keywords: existingSeo.keywords?.trim() || autoKeywords,
    schema: existingSeo.schema?.trim() || "Product",
  };

  return {
    ...seo,
    jsonLd: getProductSchema({ ...product, seo }),
  };
}

/**
 * Generate meta tags object for a product
 */
export function getProductMetadata(product) {
  if (!product) return {};

  const autoSeo = buildAutoProductSeo(product);
  const productPath = `/shop-heritage/${product.slug}`;
  const imagePath = product.mainImage || product.images?.[0] || DEFAULT_OG_IMAGE;

  return buildPageMetadata({
    title: autoSeo.metaTitle,
    description: autoSeo.metaDescription,
    path: productPath,
    keywords: autoSeo.keywords,
    image: imagePath,
  });
}

export function getProductBreadcrumbSchema(product) {
  if (!product) return null;
  const name = product.name || product.title || "Heritage Piece";
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Shop Heritage",
        item: `${SITE_URL}/shop-heritage`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name,
        item: toAbsoluteUrl(`/shop-heritage/${product.slug}`),
      },
    ],
  };
}

export function getShopCollectionSchema(products = []) {
  const list = Array.isArray(products) ? products : [];
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Shop Heritage | ${BRAND_NAME}`,
    description:
      "Curated heritage furniture, restored antiques, and statement objects from Royale Treasure in Jaipur.",
    url: `${SITE_URL}/shop-heritage`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: list.length,
      itemListElement: list.map((p, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: toAbsoluteUrl(`/shop-heritage/${p.slug}`),
        name: p.name || p.title,
      })),
    },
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

export function parseCustomSchemaJson(customSchemaInput) {
  if (!customSchemaInput) return null;
  if (typeof customSchemaInput === "object" && !Array.isArray(customSchemaInput)) {
    return customSchemaInput;
  }
  const raw = String(customSchemaInput).trim();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getBlogSchema(blog) {
  if (!blog) return null;

  const title = blog.title || "Heritage Journal";
  const blogUrl = toAbsoluteUrl(`/blog/${blog.slug}`);
  const cover = blog.coverImage || blog.images?.[0] || DEFAULT_OG_IMAGE;
  const imageUrl = toAbsoluteUrl(cover);
  const schemaType = blog.seo?.schema || "BlogPosting";
  const description = truncateText(
    blog.seo?.metaDescription || blog.excerpt || blog.content || title,
    240
  );
  const authorName = (blog.author || "").trim() || BRAND_NAME;
  const publishedDate = blog.publishedAt || blog.createdAt || new Date().toISOString();
  const modifiedDate = blog.updatedAt || publishedDate;
  const plainWords = String(blog.content || "")
    .replace(/^#+\s*/gm, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const tagsList = Array.isArray(blog.tags)
    ? blog.tags.filter(Boolean)
    : typeof blog.tags === "string"
    ? blog.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  const baseSchema = {
    "@context": "https://schema.org",
    "@type": schemaType,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": blogUrl,
    },
    headline: truncateText(blog.seo?.metaTitle || title, 110),
    description,
    image: [imageUrl],
    url: blogUrl,
    datePublished: publishedDate,
    dateModified: modifiedDate,
    author: {
      "@type": authorName === BRAND_NAME ? "Organization" : "Person",
      name: authorName,
      ...(authorName === BRAND_NAME ? { url: SITE_URL } : {}),
    },
    publisher: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl("/logo.png"),
      },
    },
    ...(blog.category ? { articleSection: blog.category } : {}),
    ...(blog.seo?.keywords
      ? { keywords: blog.seo.keywords }
      : tagsList.length > 0
      ? { keywords: tagsList.join(", ") }
      : {}),
    ...(plainWords > 0 ? { wordCount: plainWords } : {}),
    inLanguage: "en-IN",
  };

  const customObj = parseCustomSchemaJson(blog.seo?.customSchema);
  if (!customObj) return baseSchema;

  // If custom JSON-LD defines a complete standalone @graph or @type, merge onto baseSchema
  return {
    ...baseSchema,
    ...customObj,
    "@context": customObj["@context"] || baseSchema["@context"],
  };
}

export function buildAutoBlogSeo(blog = {}) {
  const title = (blog.title || "Royale Treasure Journal").trim();
  const category = (blog.category || "Heritage Journal").trim();
  const existingSeo = blog.seo || {};

  const autoTitle = truncateText(`${title} | ${BRAND_NAME}`, 60);
  const rawDesc =
    (blog.excerpt || "").trim() ||
    String(blog.content || "")
      .replace(/^#+\s*/gm, "")
      .replace(/\s+/g, " ")
      .trim() ||
    `Read ${title} in ${category} curated by ${BRAND_NAME} in Jaipur.`;
  const autoDescription = truncateText(rawDesc, 160);

  const tags = Array.isArray(blog.tags)
    ? blog.tags
    : typeof blog.tags === "string"
    ? blog.tags.split(",").map((t) => t.trim())
    : [];

  const keywordParts = [
    title,
    category,
    ...tags,
    "heritage interiors jaipur",
    "antique restoration india",
    BRAND_NAME,
  ]
    .map((k) => String(k || "").trim().toLowerCase())
    .filter(Boolean);
  const autoKeywords = [...new Set(keywordParts)].join(", ");

  const customSchema =
    typeof existingSeo.customSchema === "string"
      ? existingSeo.customSchema.trim()
      : existingSeo.customSchema && typeof existingSeo.customSchema === "object"
      ? JSON.stringify(existingSeo.customSchema, null, 2)
      : "";

  const seo = {
    metaTitle: existingSeo.metaTitle?.trim() || autoTitle,
    metaDescription: existingSeo.metaDescription?.trim() || autoDescription,
    keywords: existingSeo.keywords?.trim() || autoKeywords,
    schema: existingSeo.schema?.trim() || "BlogPosting",
    customSchema,
  };

  return {
    ...seo,
    jsonLd: getBlogSchema({ ...blog, seo }),
  };
}

export function getBlogMetadata(blog) {
  if (!blog) return {};

  const autoSeo = buildAutoBlogSeo(blog);
  const blogPath = `/blog/${blog.slug}`;
  const imagePath = blog.coverImage || blog.images?.[0] || DEFAULT_OG_IMAGE;

  return buildPageMetadata({
    title: autoSeo.metaTitle,
    description: autoSeo.metaDescription,
    path: blogPath,
    keywords: autoSeo.keywords,
    image: imagePath,
    type: "article",
    publishedTime: blog.publishedAt || blog.createdAt,
    modifiedTime: blog.updatedAt || blog.publishedAt || blog.createdAt,
    authors: [(blog.author || BRAND_NAME).trim()],
  });
}

export function getBlogBreadcrumbSchema(blog) {
  if (!blog) return null;
  const title = blog.title || "Article";
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Journal & Blog",
        item: `${SITE_URL}/blog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: toAbsoluteUrl(`/blog/${blog.slug}`),
      },
    ],
  };
}

export function getBlogCollectionSchema(blogs = []) {
  const list = Array.isArray(blogs) ? blogs : [];
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `The Royal Journal | ${BRAND_NAME}`,
    description:
      "Stories on heritage restoration, rare antique curation, Jaipur architecture, and timeless hospitality interiors by Royale Treasure.",
    url: `${SITE_URL}/blog`,
    publisher: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: SITE_URL,
      logo: toAbsoluteUrl("/logo.png"),
    },
    blogPost: list.map((b) => ({
      "@type": b.seo?.schema || "BlogPosting",
      headline: b.title,
      url: toAbsoluteUrl(`/blog/${b.slug}`),
      datePublished: b.publishedAt || b.createdAt,
      dateModified: b.updatedAt || b.publishedAt || b.createdAt,
      image: toAbsoluteUrl(b.coverImage || b.images?.[0] || DEFAULT_OG_IMAGE),
      author: {
        "@type": "Person",
        name: b.author || BRAND_NAME,
      },
    })),
  };
}

export function generateSchemaScript(schema) {
  if (!schema) return null;
  return JSON.stringify(schema);
}
