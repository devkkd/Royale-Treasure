import { authController } from "@/backend/controllers/authController";
import { NextResponse } from "next/server";

async function verifyAdminRequest(req) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: "Missing or invalid authorization header", status: 401 };
  }
  const token = authHeader.substring(7);
  return authController.verifyToken(token);
}

// GET /api/admin/users
export async function GET(req) {
  try {
    const auth = await verifyAdminRequest(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const admins = await authController.listAdmins();
    return NextResponse.json(admins, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Get admins error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/admin/users
export async function POST(req) {
  try {
    const auth = await verifyAdminRequest(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const result = await authController.createAdmin(body);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status || 400 }
      );
    }

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Create admin error:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
