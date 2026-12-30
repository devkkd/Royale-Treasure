import { authController } from "@/backend/controllers/authController";
import { NextResponse } from "next/server";

/**
 * POST /api/upload
 * Get a signed upload URL from Cloudflare Images
 * 
 * Request: Empty POST (just needs valid JWT token)
 * Response: { uploadUrl, imageId, accountHash, success }
 */
export async function POST(req) {
  try {
    console.log("📤 Upload request received");

    // 1. VERIFY JWT TOKEN
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      console.error("❌ Missing authorization header");
      return NextResponse.json(
        { error: "Unauthorized - Missing token" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const verifyResult = authController.verifyToken(token);

    if (verifyResult.error) {
      console.error("❌ Invalid token:", verifyResult.error);
      return NextResponse.json(
        { error: verifyResult.error },
        { status: verifyResult.status }
      );
    }

    console.log("✅ Token verified for user:", verifyResult.user.email);

    // 2. GET CLOUDFLARE CREDENTIALS
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;
    const accountHash = process.env.CLOUDFLARE_ACCOUNT_HASH;

    console.log("🔍 Checking Cloudflare credentials:");
    console.log("   • Account ID:", accountId ? "✅" : "❌");
    console.log("   • API Token:", apiToken ? "✅" : "❌");
    console.log("   • Account Hash:", accountHash ? "✅" : "❌");

    // 3. VALIDATE CREDENTIALS ARE CONFIGURED
    const credentialsValid =
      accountId &&
      accountId !== "your_account_id_here" &&
      apiToken &&
      apiToken !== "your_api_token_here" &&
      accountHash &&
      accountHash !== "your_account_hash_here";

    if (!credentialsValid) {
      console.warn("⚠️  Cloudflare credentials incomplete - Using LOCAL MODE");

      // Return local mode response
      return NextResponse.json({
        uploadUrl: "https://imagedelivery.net/mock/local-dev-mode",
        imageId: `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        isLocalMode: true,
        success: true,
        message: "Development mode: Configure Cloudflare for production",
        debugInfo: {
          accountIdConfigured:
            !!accountId && accountId !== "your_account_id_here",
          apiTokenConfigured:
            !!apiToken && apiToken !== "your_api_token_here",
          accountHashConfigured:
            !!accountHash && accountHash !== "your_account_hash_here",
        },
      });
    }

    console.log("✅ All credentials validated");

    // 4. REQUEST SIGNED UPLOAD URL FROM CLOUDFLARE
    console.log("🌐 Calling Cloudflare Images API...");
    console.log(
      `   URL: https://api.cloudflare.com/client/v4/accounts/${accountId}/images/v1/direct_upload`
    );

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

    console.log("   Response status:", cfResponse.status);

    // 5. HANDLE CLOUDFLARE RESPONSE
    if (!cfResponse.ok) {
      const errorData = await cfResponse.json();
      console.error("❌ Cloudflare API Error:");
      console.error("   Status:", cfResponse.status);
      console.error("   Errors:", errorData.errors);

      // Log specific error details
      if (errorData.errors && errorData.errors.length > 0) {
        const error = errorData.errors[0];
        console.error(`   Code: ${error.code}`);
        console.error(`   Message: ${error.message}`);
      }

      // Check for authentication errors
      if (cfResponse.status === 401 || cfResponse.status === 403) {
        console.error("🔑 Authentication issue:");
        console.error("   - Check if API token is valid");
        console.error("   - Check if token has Images permissions");
        console.error("   - Try creating a new token");

        return NextResponse.json({
          uploadUrl: "https://imagedelivery.net/mock/local-dev-mode",
          imageId: `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          isLocalMode: true,
          success: true,
          message: "Cloudflare auth failed - Using local mode",
          error: errorData.errors?.[0]?.message || "Authentication error",
          debugInfo: {
            cfStatus: cfResponse.status,
            cfError: errorData.errors?.[0]?.message,
          },
        });
      }

      // Generic error fallback
      return NextResponse.json({
        uploadUrl: "https://imagedelivery.net/mock/local-dev-mode",
        imageId: `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        isLocalMode: true,
        success: true,
        message: "Cloudflare error - Using local mode",
        error: errorData.errors?.[0]?.message || "Unknown error",
      });
    }

    const cfData = await cfResponse.json();
    console.log("✅ Signed URL received from Cloudflare");
    console.log("   Image ID:", cfData.result.id);

    // 6. RETURN SUCCESS RESPONSE
    const successResponse = {
      uploadUrl: cfData.result.uploadURL,
      imageId: cfData.result.id,
      accountHash: accountHash,
      success: true,
      mode: "cloudflare",
      message: "Ready to upload to Cloudflare Images",
      debugInfo: {
        uploadUrl: cfData.result.uploadURL.substring(0, 50) + "...", // Redact for logs
      },
    };

    console.log("✅ Sending upload URL to frontend");
    return NextResponse.json(successResponse);

  } catch (error) {
    console.error("❌ Unexpected error in upload endpoint:");
    console.error("   Error:", error.message);
    console.error("   Stack:", error.stack);

    // Return local mode fallback for any unexpected error
    return NextResponse.json({
      uploadUrl: "https://imagedelivery.net/mock/local-dev-mode",
      imageId: `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      isLocalMode: true,
      success: true,
      message: `Unexpected error - Using local mode: ${error.message}`,
      error: error.message,
    });
  }
}

/**
 * Additional Endpoints (Future)
 */

/**
 * GET /api/upload
 * Get account information (optional)
 */
export async function GET(req) {
  try {
    // Verify token
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const verifyResult = authController.verifyToken(token);

    if (verifyResult.error) {
      return NextResponse.json(
        { error: verifyResult.error },
        { status: verifyResult.status }
      );
    }

    // Return account info
    return NextResponse.json({
      account: verifyResult.user,
      uploadEndpoint: "/api/upload",
      method: "POST",
      successResponse: {
        uploadUrl: "signed_url_to_cloudflare",
        imageId: "image_id",
        accountHash: "hash_for_delivery_urls",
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
