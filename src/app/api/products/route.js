import { productController } from "@/backend/controllers/productController";
import { authController } from "@/backend/controllers/authController";
import { StorageConfigError } from "@/backend/lib/storage";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

const noStoreHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

function toCardSummary(p) {
  const cover = p.images?.[0] || p.mainImage || "";
  return {
    id: p.id,
    name: p.name || p.title,
    title: p.title || p.name,
    slug: p.slug,
    category: p.category || "Heritage Collection",
    tagline: p.tagline || "",
    price: p.price || "",
    priceRange: p.priceRange,
    mainImage: cover,
    images: cover ? [cover] : [],
    status: p.status || "in-stock",
    featured: Boolean(p.featured),
  };
}

// GET /api/products - Public endpoint (returns lightweight card fields unless ?full=true or ?slug=)
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");
    const full = searchParams.get("full") === "true";

    if (slug) {
      const product = await productController.getProductBySlug(slug);
      if (product.error) {
        return NextResponse.json(
          { message: product.error },
          { status: product.status, headers: noStoreHeaders }
        );
      }
      return NextResponse.json(product, { headers: noStoreHeaders });
    }

    let products = await productController.getAllProducts();
    if (category) {
      products = products.filter(
        (p) => p.category?.toLowerCase() === category.toLowerCase()
      );
    }
    if (featured === "true") {
      products = products.filter((p) => p.featured);
    }

    const payload = full ? products : products.map(toCardSummary);
    return NextResponse.json(payload, { headers: noStoreHeaders });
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
    const auth = await authController.verifyToken(token);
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
