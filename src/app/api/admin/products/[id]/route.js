import { productController } from "@/backend/controllers/productController";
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

// GET /api/admin/products/[id]
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const result = await productController.getProductById(id);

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

    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const existing = await productController.getProductById(id);
    const body = await req.json();
    const result = await productController.updateProduct(id, body);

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
    const status = error instanceof StorageConfigError ? error.status : 500;
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status }
    );
  }
}

// DELETE /api/admin/products/[id]
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const existing = await productController.getProductById(id);
    const result = await productController.deleteProduct(id);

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
    const status = error instanceof StorageConfigError ? error.status : 500;
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status }
    );
  }
}
