import { authController } from "@/backend/controllers/authController";
import { isMongoConfigured } from "@/backend/lib/mongodb";
import {
  isBlobConfigured,
  isCloudflareImagesConfigured,
  isR2Configured,
  isVercelEnv,
} from "@/backend/lib/storage";
import { NextResponse } from "next/server";

/**
 * POST /api/upload
 * Determines the best available upload target:
 * 1. Direct Cloudflare Images upload (when valid Cloudflare Images credentials exist)
 * 2. Server-assisted upload via /api/upload/local (Vercel Blob, Cloudflare R2, MongoDB Atlas, or local disk)
 */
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

    if (isCloudflareImagesConfigured()) {
      const accountId = process.env.CLOUDFLARE_ACCOUNT_ID.trim();
      const apiToken = process.env.CLOUDFLARE_API_TOKEN.trim();
      const accountHash = process.env.CLOUDFLARE_ACCOUNT_HASH.trim();

      try {
        const cfResponse = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${accountId}/images/v1/direct_upload`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (cfResponse.ok) {
          const cfData = await cfResponse.json();
          return NextResponse.json({
            uploadUrl: cfData.result.uploadURL,
            imageId: cfData.result.id,
            accountHash,
            success: true,
            mode: "cloudflare",
            message: "Ready to upload to Cloudflare Images",
          });
        }

        const errData = await cfResponse.json().catch(() => ({}));
        console.warn(
          "Cloudflare Images direct_upload unavailable, falling back:",
          cfResponse.status,
          errData.errors?.[0]?.message || ""
        );
      } catch (cfErr) {
        console.warn("Cloudflare Images request failed, falling back:", cfErr.message);
      }
    }

    if (
      isVercelEnv() &&
      !isBlobConfigured() &&
      !isR2Configured() &&
      !isMongoConfigured()
    ) {
      return NextResponse.json(
        {
          error:
            "Image upload storage is not configured on Vercel. Add MONGODB_URI (MongoDB Atlas), BLOB_READ_WRITE_TOKEN (Vercel Blob), or valid Cloudflare credentials in Vercel Environment Variables.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      isLocalMode: true,
      mode: "server-upload",
      uploadEndpoint: "/api/upload/local",
      provider: isBlobConfigured()
        ? "vercel-blob"
        : isR2Configured()
        ? "r2"
        : isMongoConfigured()
        ? "mongodb"
        : "local",
      success: true,
      message: "Using server upload endpoint",
    });
  } catch (error) {
    console.error("Unexpected error in /api/upload:", error);
    return NextResponse.json(
      { error: error.message || "Failed to initialize upload" },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const verifyResult = await authController.verifyToken(token);
    if (verifyResult.error) {
      return NextResponse.json(
        { error: verifyResult.error },
        { status: verifyResult.status }
      );
    }

    return NextResponse.json({
      account: verifyResult.user,
      uploadEndpoint: "/api/upload",
      serverUploadEndpoint: "/api/upload/local",
      providers: {
        mongodb: isMongoConfigured(),
        vercelBlob: isBlobConfigured(),
        cloudflareR2: isR2Configured(),
        cloudflareImages: isCloudflareImagesConfigured(),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("GET /api/upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
