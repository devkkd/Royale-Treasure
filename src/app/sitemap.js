import { productController } from "@/backend/controllers/productController";
import { blogController } from "@/backend/controllers/blogController";
import { servicesData } from "@/data/services";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const now = new Date();

  const staticRoutes = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/services`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    ...servicesData.map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    { url: `${SITE_URL}/shop-heritage`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/legacy`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/founding-team`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/heritage-curator`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact-us`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/begin-conversation`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];

  const [products, blogs] = await Promise.all([
    productController.getAllProducts(),
    blogController.getPublishedBlogs(),
  ]);

  const productRoutes = (Array.isArray(products) ? products : [])
    .filter((p) => p?.slug && p.slug !== "test")
    .map((p) => ({
      url: `${SITE_URL}/shop-heritage/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

  const blogRoutes = (Array.isArray(blogs) ? blogs : [])
    .filter((b) => b?.slug)
    .map((b) => ({
      url: `${SITE_URL}/blog/${b.slug}`,
      lastModified: b.updatedAt ? new Date(b.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
