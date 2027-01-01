import { authController } from "@/backend/controllers/authController";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Missing or invalid authorization header" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const verifyResult = await authController.verifyToken(token);

    if (verifyResult.error) {
      return NextResponse.json(
        { message: verifyResult.error },
        { status: verifyResult.status }
      );
    }

    // User is authenticated, return stats
    const stats = await authController.getStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
