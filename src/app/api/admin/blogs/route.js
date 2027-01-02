import { blogController } from "@/backend/controllers/blogController";
import { authController } from "@/backend/controllers/authController";
import { StorageConfigError } from "@/backend/lib/storage";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

async function verifyToken(req) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: "Missing or invalid authorization header", status: 401 };
  }

  const token = authHeader.substring(7);
  const result = await authController.verifyToken(token);

  if (result.error) {
    return { error: result.error, status: result.status };
  }

  return { valid: true };
}

// GET /api/admin/blogs
export async function GET(req) {
  try {
    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const blogs = await blogController.getAllBlogs();
    return NextResponse.json(blogs, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Admin get blogs error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/admin/blogs
export async function POST(req) {
  try {
    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const result = await blogController.createBlog(body);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    revalidatePath("/blog");
    revalidatePath(`/blog/${result.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Admin create blog error:", error);
    const status = error instanceof StorageConfigError ? error.status : 500;
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status }
    );
  }
}
