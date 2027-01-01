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

// GET /api/admin/products
export async function GET(req) {
  try {
    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const products = await productController.getAllProducts();
    return NextResponse.json(products, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Get products error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/admin/products
export async function POST(req) {
  try {
    const auth = await verifyToken(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const result = await productController.createProduct(body);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    revalidatePath("/shop-heritage");
    revalidatePath(`/shop-heritage/${result.slug}`);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    const status = error instanceof StorageConfigError ? error.status : 500;
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status }
    );
  }
}
