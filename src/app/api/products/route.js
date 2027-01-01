import { productController } from "@/backend/controllers/productController";
import { authController } from "@/backend/controllers/authController";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

const noStoreHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

// GET /api/products - Public endpoint (supports optional ?slug=, ?category=, ?featured=true)
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");

    if (slug) {
      const product = productController.getProductBySlug(slug);
      if (product.error) {
        return NextResponse.json(
          { message: product.error },
          { status: product.status, headers: noStoreHeaders }
        );
      }
      return NextResponse.json(product, { headers: noStoreHeaders });
    }

    let products = productController.getAllProducts();
    if (category) {
      products = products.filter(
        (p) => p.category?.toLowerCase() === category.toLowerCase()
      );
    }
    if (featured === "true") {
      products = products.filter((p) => p.featured);
    }

    return NextResponse.json(products, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Get products error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500, headers: noStoreHeaders }
    );
  }
}

// POST /api/products - Authenticated create endpoint (mirrors /api/admin/products)
export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Unauthorized: Admin token required to create products" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const auth = authController.verifyToken(token);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const result = productController.createProduct(body);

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
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
