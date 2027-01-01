// Product Model - File-based JSON persistence layer
import fs from "fs";
import path from "path";

const PRODUCTS_FILE = path.join(process.cwd(), "data", "products.json");

function ensureDataDir() {
  const dir = path.dirname(PRODUCTS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function slugify(value = "") {
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function ensureUniqueSlug(baseSlug, products, ignoreId = null) {
  const cleanBase = slugify(baseSlug) || `heritage-piece-${Date.now()}`;
  let candidate = cleanBase;
  let counter = 2;

  while (
    products.some(
      (p) => p.slug === candidate && (ignoreId === null || p.id !== ignoreId)
    )
  ) {
    candidate = `${cleanBase}-${counter}`;
    counter += 1;
  }

  return candidate;
}

function normalizeImages(imagesInput, mainImageInput) {
  const list = Array.isArray(imagesInput)
    ? imagesInput.map((s) => (typeof s === "string" ? s.trim() : "")).filter(Boolean)
    : [];

  const cleanMain = typeof mainImageInput === "string" ? mainImageInput.trim() : "";

  if (cleanMain && !list.includes(cleanMain)) {
    list.unshift(cleanMain);
  }

  const mainImage = cleanMain && list.includes(cleanMain) ? cleanMain : list[0] || "";
  return { images: list, mainImage };
}

function normalizePricing(priceInput, priceRangeInput) {
  const range =
    priceRangeInput && typeof priceRangeInput === "object"
      ? {
          min:
            priceRangeInput.min !== undefined && priceRangeInput.min !== ""
              ? Number(priceRangeInput.min)
              : null,
          max:
            priceRangeInput.max !== undefined && priceRangeInput.max !== ""
              ? Number(priceRangeInput.max)
              : null,
          currency: priceRangeInput.currency || "INR",
        }
      : null;

  const hasValidMin = range && Number.isFinite(range.min) && range.min > 0;
  const hasValidMax = range && Number.isFinite(range.max) && range.max > 0;

  let price = typeof priceInput === "string" ? priceInput.trim() : "";
  if (!price) {
    if (hasValidMin && hasValidMax) {
      price = `₹${range.min.toLocaleString("en-IN")} - ₹${range.max.toLocaleString("en-IN")}`;
    } else if (hasValidMin) {
      price = `₹${range.min.toLocaleString("en-IN")}`;
    } else if (hasValidMax) {
      price = `Up to ₹${range.max.toLocaleString("en-IN")}`;
    }
  }

  const cleanRange =
    hasValidMin || hasValidMax
      ? {
          min: hasValidMin ? range.min : 0,
          max: hasValidMax ? range.max : range.min || 0,
          currency: range.currency || "INR",
        }
      : undefined;

  return { price, priceRange: cleanRange };
}

function buildProductRecord(data, products, existing = null) {
  const name = (data.name || data.title || existing?.name || "").trim();
  const slugSource =
    data.slug !== undefined && data.slug.trim() !== ""
      ? data.slug
      : existing?.slug || name;
  const slug = ensureUniqueSlug(slugSource, products, existing?.id ?? null);

  const { images, mainImage } = normalizeImages(
    data.images !== undefined ? data.images : existing?.images,
    data.mainImage !== undefined ? data.mainImage : existing?.mainImage
  );

  const { price, priceRange } = normalizePricing(
    data.price !== undefined ? data.price : existing?.price,
    data.priceRange !== undefined ? data.priceRange : existing?.priceRange
  );

  const description = (
    data.description !== undefined ? data.description : existing?.description || ""
  ).trim();

  const descriptionChanged =
    existing !== null &&
    data.description !== undefined &&
    description !== (existing.description || "").trim();

  const descriptionParagraphs = description
    ? description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    : [];

  const intro =
    Array.isArray(data.intro) && data.intro.length > 0
      ? data.intro
      : descriptionChanged
      ? descriptionParagraphs
      : existing?.intro && existing.intro.length > 0
      ? existing.intro
      : descriptionParagraphs;

  const featuresInput = data.details?.features ?? data.features;
  const features = Array.isArray(featuresInput)
    ? featuresInput.map((f) => String(f).trim()).filter(Boolean)
    : existing?.details?.features;

  const details =
    data.details || features || descriptionChanged
      ? {
          lead: data.details?.lead || existing?.details?.lead || name,
          paragraphs:
            Array.isArray(data.details?.paragraphs) && data.details.paragraphs.length > 0
              ? data.details.paragraphs
              : descriptionChanged
              ? descriptionParagraphs
              : existing?.details?.paragraphs || intro,
          features: features || [],
        }
      : existing?.details;

  const now = new Date().toISOString();

  return {
    ...(existing || {}),
    ...data,
    id: existing ? existing.id : products.length > 0 ? Math.max(...products.map((p) => Number(p.id) || 0)) + 1 : 1,
    name,
    slug,
    category: (data.category ?? existing?.category ?? "Heritage Collection").trim() || "Heritage Collection",
    subcategory: (data.subcategory ?? existing?.subcategory ?? "").trim(),
    tagline: (data.tagline ?? existing?.tagline ?? "").trim(),
    description,
    period: (data.period ?? existing?.period ?? "To be confirmed").trim() || "To be confirmed",
    material: (data.material ?? existing?.material ?? "To be confirmed").trim() || "To be confirmed",
    origin: (data.origin ?? existing?.origin ?? "To be confirmed").trim() || "To be confirmed",
    price,
    ...(priceRange ? { priceRange } : {}),
    mainImage,
    images,
    intro,
    ...(details ? { details } : {}),
    dimensions: {
      length: data.dimensions?.length ?? existing?.dimensions?.length ?? "",
      width: data.dimensions?.width ?? existing?.dimensions?.width ?? "",
      height: data.dimensions?.height ?? existing?.dimensions?.height ?? "",
    },
    condition: data.condition ?? existing?.condition ?? "Good",
    status: data.status ?? existing?.status ?? "in-stock",
    featured: Boolean(data.featured ?? existing?.featured ?? false),
    seo: {
      metaTitle: data.seo?.metaTitle ?? existing?.seo?.metaTitle ?? "",
      metaDescription: data.seo?.metaDescription ?? existing?.seo?.metaDescription ?? "",
      keywords: data.seo?.keywords ?? existing?.seo?.keywords ?? "",
      schema: data.seo?.schema ?? existing?.seo?.schema ?? "Product",
    },
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

function loadProducts() {
  ensureDataDir();
  if (!fs.existsSync(PRODUCTS_FILE)) {
    fs.writeFileSync(PRODUCTS_FILE, "[]");
    return [];
  }

  try {
    const raw = fs.readFileSync(PRODUCTS_FILE, "utf8").trim();
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to read products.json:", err);
    return [];
  }
}

function saveProducts(products) {
  ensureDataDir();
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
}

export const ProductModel = {
  findById: (id) => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) return undefined;
    return loadProducts().find((product) => Number(product.id) === numericId);
  },

  findBySlug: (slug) => {
    const products = loadProducts();
    return products.find((product) => product.slug === slug);
  },

  getAll: () => {
    return loadProducts();
  },

  getFeatured: () => {
    return loadProducts().filter((p) => p.featured);
  },

  getByCategory: (category) => {
    return loadProducts().filter((p) => p.category === category);
  },

  getRelated: (slug, limit = 3) => {
    const products = loadProducts();
    const current = products.find((p) => p.slug === slug);
    const others = products.filter((p) => p.slug !== slug);
    if (!current) return others.slice(0, limit);

    const sameCategory = others.filter((p) => p.category === current.category);
    const remaining = others.filter((p) => p.category !== current.category);
    return [...sameCategory, ...remaining].slice(0, limit);
  },

  create: (productData) => {
    const products = loadProducts();
    const newProduct = buildProductRecord(productData, products, null);
    products.push(newProduct);
    saveProducts(products);
    return newProduct;
  },

  update: (id, updateData) => {
    const numericId = Number(id);
    const products = loadProducts();
    const index = products.findIndex((product) => Number(product.id) === numericId);
    if (index === -1) return null;

    const updatedProduct = buildProductRecord(updateData, products, products[index]);
    products[index] = updatedProduct;
    saveProducts(products);
    return updatedProduct;
  },

  delete: (id) => {
    const numericId = Number(id);
    const products = loadProducts();
    const filtered = products.filter((product) => Number(product.id) !== numericId);
    if (filtered.length === products.length) return false;
    saveProducts(filtered);
    return true;
  },

  getStats: () => {
    const products = loadProducts();
    return {
      total: products.length,
      featured: products.filter((p) => p.featured).length,
      categories: [...new Set(products.map((p) => p.category).filter(Boolean))],
    };
  },
};
