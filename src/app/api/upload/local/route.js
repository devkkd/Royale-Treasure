import { authController } from "@/backend/controllers/authController";
import { StorageConfigError, uploadProductImage } from "@/backend/lib/storage";
import { NextResponse } from "next/server";

const ALLOWED_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized - Missing token" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const verifyResult = await authController.verifyToken(token);
    if (verifyResult.error) {
      return NextResponse.json(
        { error: verifyResult.error },
        { status: verifyResult.status }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Invalid image type. Use JPEG, PNG, or WebP." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.byteLength > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds maximum size of 10MB." },
        { status: 400 }
      );
    }

    const safeBase =
      (file.name || "product")
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "-")
        .slice(0, 40) || "product";

    const filename = `${safeBase}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}${ext}`;

    const result = await uploadProductImage({
      buffer,
      filename,
      contentType: file.type,
    });

    return NextResponse.json({
      success: true,
      url: result.url,
      storage: result.storage,
    });
  } catch (error) {
    console.error("Upload error:", error);
    const status = error instanceof StorageConfigError ? error.status : 500;
    return NextResponse.json(
      { error: error.message || "Failed to save uploaded image" },
      { status }
    );
  }
}
