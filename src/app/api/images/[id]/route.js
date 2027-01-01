import { getMongoImage } from "@/backend/lib/storage";
import { NextResponse } from "next/server";

export async function GET(_req, { params }) {
  try {
    const { id } = await params;
    const image = await getMongoImage(id);

    if (!image) {
      return NextResponse.json({ message: "Image not found" }, { status: 404 });
    }

    return new NextResponse(image.buffer, {
      status: 200,
      headers: {
        "Content-Type": image.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Image fetch error:", error);
    return NextResponse.json(
      { message: "Failed to load image" },
      { status: 500 }
    );
  }
}
