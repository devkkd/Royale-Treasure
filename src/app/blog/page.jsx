import BlogListPage from "@/components/BlogListPage";
import { blogController } from "@/backend/controllers/blogController";
import { buildPageMetadata, getBlogCollectionSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "The Royal Journal | Heritage Restoration & Antique Curation Blog",
  description:
    "Read essays and insights from Royale Treasure in Jaipur on heritage fort and haveli restoration, antique furniture curation, and luxury hospitality interiors.",
  path: "/blog",
  keywords:
    "royale treasure blog, heritage restoration jaipur, antique furniture curation, haveli restoration india, luxury hospitality interiors",
  image: "/images/products/2.webp",
});

function toSummary(b) {
  return {
    id: b.id,
    title: b.title,
    slug: b.slug,
    category: b.category || "Heritage Journal",
    author: b.author || "Royale Treasure",
    excerpt: b.excerpt || "",
    coverImage: b.coverImage || b.images?.[0] || "",
    images: Array.isArray(b.images) ? b.images : [],
    tags: Array.isArray(b.tags) ? b.tags : [],
    readTime: b.readTime || "3 min read",
    featured: Boolean(b.featured),
    publishedAt: b.publishedAt || b.createdAt,
  };
}

export default async function BlogPage() {
  const blogs = await blogController.getPublishedBlogs();
  const list = (Array.isArray(blogs) ? blogs : []).map(toSummary);
  const collectionSchema = getBlogCollectionSchema(blogs);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <BlogListPage initialBlogs={list} />
    </>
  );
}
