// Blog Model - MongoDB Atlas primary store with JSON/Blob/R2 fallback
import {
  getMongoDb,
  isMongoConfigured,
  isMongoConnectionError,
} from "@/backend/lib/mongodb";
import {
  readBlogsStore,
  readLocalBlogsFile,
  writeBlogsStore,
} from "@/backend/lib/storage";
import { BRAND_NAME, buildAutoBlogSeo } from "@/lib/seo";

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

function ensureUniqueSlug(baseSlug, blogs, ignoreId = null) {
  const cleanBase = slugify(baseSlug) || `journal-entry-${Date.now()}`;
  let candidate = cleanBase;
  let counter = 2;

  while (
    blogs.some(
      (b) => b.slug === candidate && (ignoreId === null || b.id !== ignoreId)
    )
  ) {
    candidate = `${cleanBase}-${counter}`;
    counter += 1;
  }

  return candidate;
}

function normalizeBlogImages(imagesInput, coverImageInput) {
  const list = Array.isArray(imagesInput)
    ? imagesInput.map((s) => (typeof s === "string" ? s.trim() : "")).filter(Boolean)
    : [];

  const cleanCover = typeof coverImageInput === "string" ? coverImageInput.trim() : "";
  if (cleanCover && !list.includes(cleanCover)) {
    list.unshift(cleanCover);
  }

  const coverImage = cleanCover && list.includes(cleanCover) ? cleanCover : list[0] || "";
  return { images: list, coverImage };
}

function normalizeTags(tagsInput, fallback = []) {
  if (Array.isArray(tagsInput)) {
    return [...new Set(tagsInput.map((t) => String(t).trim()).filter(Boolean))];
  }
  if (typeof tagsInput === "string") {
    return [
      ...new Set(
        tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      ),
    ];
  }
  return Array.isArray(fallback) ? fallback : [];
}

function estimateReadTime(content = "") {
  const words = String(content)
    .replace(/^#+\s*/gm, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

function buildBlogRecord(data, blogs, existing = null) {
  const title = (data.title || existing?.title || "").trim();
  const slugSource =
    data.slug !== undefined && data.slug.trim() !== ""
      ? data.slug
      : existing?.slug || title;
  const slug = ensureUniqueSlug(slugSource, blogs, existing?.id ?? null);

  const { images, coverImage } = normalizeBlogImages(
    data.images !== undefined ? data.images : existing?.images,
    data.coverImage !== undefined ? data.coverImage : existing?.coverImage
  );

  const content = (
    data.content !== undefined ? data.content : existing?.content || ""
  ).trim();

  const excerpt = (
    data.excerpt !== undefined ? data.excerpt : existing?.excerpt || ""
  ).trim();

  const tags = normalizeTags(data.tags, existing?.tags);
  const status = data.status ?? existing?.status ?? "published";
  const now = new Date().toISOString();

  const nextId = existing
    ? existing.id
    : blogs.length > 0
    ? Math.max(...blogs.map((b) => Number(b.id) || 0)) + 1
    : 1;

  const publishedAt =
    data.publishedAt && String(data.publishedAt).trim()
      ? String(data.publishedAt).trim()
      : existing?.publishedAt || (status === "published" ? now : "");

  const readTimeInput =
    data.readTime !== undefined ? String(data.readTime).trim() : existing?.readTime || "";

  const baseRecord = {
    ...(existing || {}),
    id: nextId,
    title,
    slug,
    category:
      (data.category ?? existing?.category ?? "Heritage Journal").trim() ||
      "Heritage Journal",
    author:
      (data.author ?? existing?.author ?? BRAND_NAME).trim() || BRAND_NAME,
    excerpt,
    content,
    coverImage,
    images,
    tags,
    readTime: readTimeInput || estimateReadTime(content),
    status: status === "draft" ? "draft" : "published",
    featured: Boolean(data.featured ?? existing?.featured ?? false),
    publishedAt: publishedAt || now,
    seo: {
      metaTitle: data.seo?.metaTitle ?? existing?.seo?.metaTitle ?? "",
      metaDescription:
        data.seo?.metaDescription ?? existing?.seo?.metaDescription ?? "",
      keywords: data.seo?.keywords ?? existing?.seo?.keywords ?? "",
      schema: data.seo?.schema ?? existing?.seo?.schema ?? "BlogPosting",
      customSchema:
        data.seo?.customSchema !== undefined
          ? data.seo.customSchema
          : existing?.seo?.customSchema ?? "",
    },
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const computedSeo = buildAutoBlogSeo(baseRecord);

  return {
    ...baseRecord,
    seo: {
      metaTitle: computedSeo.metaTitle,
      metaDescription: computedSeo.metaDescription,
      keywords: computedSeo.keywords,
      schema: computedSeo.schema,
      customSchema: computedSeo.customSchema,
    },
  };
}

async function getBlogsCollection() {
  const db = await getMongoDb();
  const col = db.collection("blogs");

  const count = await col.estimatedDocumentCount();
  if (count === 0) {
    const seed = await readLocalBlogsFile();
    if (seed.length > 0) {
      await col.insertMany(seed.map((b) => ({ ...b }))).catch(() => {});
    }
  }

  return col;
}

export const BlogModel = {
  findById: async (id) => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) return undefined;

    if (isMongoConfigured()) {
      try {
        const col = await getBlogsCollection();
        return await col.findOne({ id: numericId }, { projection: { _id: 0 } });
      } catch (err) {
        if (!isMongoConnectionError(err)) throw err;
        console.warn("MongoDB unavailable in BlogModel.findById, falling back:", err.message);
      }
    }

    const blogs = await readBlogsStore();
    return blogs.find((b) => Number(b.id) === numericId);
  },

  findBySlug: async (slug, { includeDrafts = false } = {}) => {
    if (isMongoConfigured()) {
      try {
        const col = await getBlogsCollection();
        const query = includeDrafts ? { slug } : { slug, status: "published" };
        return await col.findOne(query, { projection: { _id: 0 } });
      } catch (err) {
        if (!isMongoConnectionError(err)) throw err;
        console.warn("MongoDB unavailable in BlogModel.findBySlug, falling back:", err.message);
      }
    }

    const blogs = await readBlogsStore();
    return blogs.find(
      (b) => b.slug === slug && (includeDrafts || b.status !== "draft")
    );
  },

  getAll: async () => {
    if (isMongoConfigured()) {
      try {
        const col = await getBlogsCollection();
        return await col
          .find({}, { projection: { _id: 0 } })
          .sort({ publishedAt: -1, id: -1 })
          .toArray();
      } catch (err) {
        if (!isMongoConnectionError(err)) throw err;
        console.warn("MongoDB unavailable in BlogModel.getAll, falling back:", err.message);
      }
    }

    const blogs = await readBlogsStore();
    return [...blogs].sort(
      (a, b) => new Date(b.publishedAt || b.createdAt || 0) - new Date(a.publishedAt || a.createdAt || 0)
    );
  },

  getPublished: async () => {
    const all = await BlogModel.getAll();
    return all.filter((b) => b.status !== "draft");
  },

  getRelated: async (slug, limit = 3) => {
    const published = await BlogModel.getPublished();
    const current = published.find((b) => b.slug === slug);
    const others = published.filter((b) => b.slug !== slug);
    if (!current) return others.slice(0, limit);

    const sameCategory = others.filter((b) => b.category === current.category);
    const remaining = others.filter((b) => b.category !== current.category);
    return [...sameCategory, ...remaining].slice(0, limit);
  },

  create: async (blogData) => {
    if (isMongoConfigured()) {
      const col = await getBlogsCollection();
      const existingList = await col
        .find({}, { projection: { id: 1, slug: 1, _id: 0 } })
        .toArray();
      const newBlog = buildBlogRecord(blogData, existingList, null);
      await col.insertOne({ ...newBlog });
      return newBlog;
    }

    const blogs = await readBlogsStore();
    const newBlog = buildBlogRecord(blogData, blogs, null);
    blogs.unshift(newBlog);
    await writeBlogsStore(blogs);
    return newBlog;
  },

  update: async (id, updateData) => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) return null;

    if (isMongoConfigured()) {
      const col = await getBlogsCollection();
      const existing = await col.findOne(
        { id: numericId },
        { projection: { _id: 0 } }
      );
      if (!existing) return null;

      const allMeta = await col
        .find({}, { projection: { id: 1, slug: 1, _id: 0 } })
        .toArray();
      const updatedBlog = buildBlogRecord(updateData, allMeta, existing);
      await col.replaceOne({ id: numericId }, updatedBlog);
      return updatedBlog;
    }

    const blogs = await readBlogsStore();
    const index = blogs.findIndex((b) => Number(b.id) === numericId);
    if (index === -1) return null;

    const updatedBlog = buildBlogRecord(updateData, blogs, blogs[index]);
    blogs[index] = updatedBlog;
    await writeBlogsStore(blogs);
    return updatedBlog;
  },

  delete: async (id) => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) return false;

    if (isMongoConfigured()) {
      const col = await getBlogsCollection();
      const res = await col.deleteOne({ id: numericId });
      return res.deletedCount > 0;
    }

    const blogs = await readBlogsStore();
    const filtered = blogs.filter((b) => Number(b.id) !== numericId);
    if (filtered.length === blogs.length) return false;
    await writeBlogsStore(filtered);
    return true;
  },

  getStats: async () => {
    const blogs = await BlogModel.getAll();
    return {
      total: blogs.length,
      published: blogs.filter((b) => b.status !== "draft").length,
      drafts: blogs.filter((b) => b.status === "draft").length,
      featured: blogs.filter((b) => b.featured).length,
      categories: [...new Set(blogs.map((b) => b.category).filter(Boolean))],
    };
  },
};
