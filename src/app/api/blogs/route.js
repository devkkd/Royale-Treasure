import { blogController } from "@/backend/controllers/blogController";
import { NextResponse } from "next/server";

function toBlogSummary(b) {
  const cover = b.coverImage || b.images?.[0] || "";
  return {
    id: b.id,
    title: b.title,
    slug: b.slug,
    category: b.category || "Heritage Journal",
    author: b.author || "Royale Treasure",
    excerpt: b.excerpt || "",
    coverImage: cover,
    tags: Array.isArray(b.tags) ? b.tags : [],
    readTime: b.readTime || "3 min read",
    status: b.status || "published",
    featured: Boolean(b.featured),
    publishedAt: b.publishedAt || b.createdAt,
  };
}

// GET /api/blogs - Public published blog listing
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const tag = searchParams.get("tag");
    const featured = searchParams.get("featured");
    const search = searchParams.get("search");

    let blogs = await blogController.getPublishedBlogs();

    if (category && category !== "All") {
      const catLower = category.toLowerCase();
      blogs = blogs.filter(
        (b) => (b.category || "").toLowerCase() === catLower
      );
    }

    if (tag) {
      const tagLower = tag.toLowerCase();
      blogs = blogs.filter(
        (b) =>
          Array.isArray(b.tags) &&
          b.tags.some((t) => t.toLowerCase() === tagLower)
      );
    }

    if (featured === "true") {
      blogs = blogs.filter((b) => b.featured);
    }

    if (search) {
      const q = search.toLowerCase();
      blogs = blogs.filter(
        (b) =>
          (b.title || "").toLowerCase().includes(q) ||
          (b.excerpt || "").toLowerCase().includes(q) ||
          (b.category || "").toLowerCase().includes(q)
      );
    }

    return NextResponse.json(blogs.map(toBlogSummary), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Get public blogs error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
