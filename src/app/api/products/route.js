import { productController } from "@/backend/controllers/productController";
import { NextResponse } from "next/server";

// GET /api/products - Public endpoint (no auth required)
export async function GET(req) {
  try {
    const products = productController.getAllProducts();
    return NextResponse.json(products);
  } catch (error) {
    console.error("Get products error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
