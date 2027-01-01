import { productController } from "@/backend/controllers/productController";
import { authController } from "@/backend/controllers/authController";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

function verifyToken(req) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: "Missing or invalid authorization header", status: 401 };
  }

  const token = authHeader.substring(7);
  const result = authController.verifyToken(token);

  if (result.error) {
    return { error: result.error, status: result.status };
  }

  return { valid: true };
}

// GET /api/admin/products/[id]
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    const auth = verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const result = productController.getProductById(id);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Get product error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/products/[id]
export async function PUT(req, { params }) {
  try {
    const { id } = await params;

    const auth = verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const existing = productController.getProductById(id);
    const body = await req.json();
    const result = productController.updateProduct(id, body);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    revalidatePath("/shop-heritage");
    if (existing?.slug && existing.slug !== result.slug) {
      revalidatePath(`/shop-heritage/${existing.slug}`);
    }
    revalidatePath(`/shop-heritage/${result.slug}`);

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/products/[id]
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    const auth = verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const existing = productController.getProductById(id);
    const result = productController.deleteProduct(id);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    revalidatePath("/shop-heritage");
    if (existing?.slug) {
      revalidatePath(`/shop-heritage/${existing.slug}`);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
