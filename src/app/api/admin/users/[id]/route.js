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

// PUT /api/admin/users/[id]
export async function PUT(req, { params }) {
  try {
    const auth = await verifyAdminRequest(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const body = await req.json();
    const result = await authController.updateAdmin(id, body);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status || 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Update admin error:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/users/[id]
export async function DELETE(req, { params }) {
  try {
    const auth = await verifyAdminRequest(req);
    if (auth.error) {
      return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const result = await authController.deleteAdmin(id, auth.user.id);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status || 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Delete admin error:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
