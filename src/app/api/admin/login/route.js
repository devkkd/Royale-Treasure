import { authController } from "@/backend/controllers/authController";
import { isMongoConnectionError } from "@/backend/lib/mongodb";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    const result = await authController.login(email, password);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status || 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Login error:", error);
    if (isMongoConnectionError(error)) {
      return NextResponse.json(
        {
          message:
            "Database connection failed: whitelist your IP (0.0.0.0/0) in MongoDB Atlas Network Access.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
