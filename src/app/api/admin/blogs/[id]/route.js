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

// GET /api/admin/blogs/[id]
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const result = await blogController.getBlogById(id);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Admin get blog error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/blogs/[id]
export async function PUT(req, { params }) {
  try {
    const { id } = await params;

    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const existing = await blogController.getBlogById(id);
    const body = await req.json();
    const result = await blogController.updateBlog(id, body);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    revalidatePath("/blog");
    if (existing?.slug && existing.slug !== result.slug) {
      revalidatePath(`/blog/${existing.slug}`);
    }
    revalidatePath(`/blog/${result.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Admin update blog error:", error);
    const status = error instanceof StorageConfigError ? error.status : 500;
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status }
    );
  }
}

// DELETE /api/admin/blogs/[id]
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const existing = await blogController.getBlogById(id);
    const result = await blogController.deleteBlog(id);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    revalidatePath("/blog");
    if (existing?.slug) {
      revalidatePath(`/blog/${existing.slug}`);
    }
    revalidatePath("/sitemap.xml");

    return NextResponse.json(result);
  } catch (error) {
    console.error("Admin delete blog error:", error);
    const status = error instanceof StorageConfigError ? error.status : 500;
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status }
    );
  }
}
