import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createPresignedPutUrl, generateHeroVideoKey } from "@/lib/aws/s3";
import { getPublicMediaBaseUrl } from "@/lib/env";
import { presignHeroVideoSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * Issues a short-lived presigned S3 PUT URL for uploading an optimised
 * MP4 or WebM homepage hero craftsmanship video directly from the admin browser to S3.
 */
export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = presignHeroVideoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid hero video upload request." },
        { status: 400 }
      );
    }

    const key = generateHeroVideoKey(parsed.data.filename, parsed.data.contentType);
    const uploadUrl = await createPresignedPutUrl({
      key,
      contentType: parsed.data.contentType,
      expiresInSeconds: 600,
    });
    const mediaBaseUrl = getPublicMediaBaseUrl();

    return NextResponse.json({
      key,
      uploadUrl,
      publicUrl: mediaBaseUrl ? `${mediaBaseUrl}/${key}` : "",
      expiresInSeconds: 600,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to prepare hero video upload URL.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

