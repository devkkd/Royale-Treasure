import { blogController } from "@/backend/controllers/blogController";
import { NextResponse } from "next/server";

// GET /api/blogs/[slug] - Public published blog detail
export async function GET(_req, { params }) {
  try {
    const { slug } = await params;
    const blog = await blogController.getBlogBySlug(slug);

    if (blog.error) {
      return NextResponse.json(
        { message: blog.error },
        { status: blog.status }
      );
    }

    return NextResponse.json(blog, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Get public blog detail error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
