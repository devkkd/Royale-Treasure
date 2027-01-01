import { productController } from "@/backend/controllers/productController";
import { NextResponse } from "next/server";

const noStoreHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

// GET /api/products/[slug] - Public single-product + related endpoint
export async function GET(_req, { params }) {
  try {
    const { slug } = await params;
    const product = await productController.getProductBySlug(slug);

    if (product.error) {
      return NextResponse.json(
        { message: product.error },
        { status: product.status, headers: noStoreHeaders }
      );
    }

    const related = await productController.getRelatedProducts(slug, 3);
    return NextResponse.json({ product, related }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Get product by slug error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500, headers: noStoreHeaders }
    );
  }
}
