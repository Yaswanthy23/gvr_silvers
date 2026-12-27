import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  createPresignedPutUrl,
  generateCatalogueObjectKeys,
  generateSiteAssetKey,
} from "@/lib/aws/s3";
import { getPublicMediaBaseUrl } from "@/lib/env";
import { presignBatchSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * Issues short-lived (5 minute) presigned S3 PUT URLs for up to 50 images per batch.
 * Never exposes AWS credentials to the browser.
 */
export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = presignBatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid upload batch request." },
        { status: 400 }
      );
    }

    const { purpose, metal, albumId, files } = parsed.data;
    const mediaBaseUrl = getPublicMediaBaseUrl();

    if (purpose === "catalogue") {
      if (!metal || !albumId) {
        return NextResponse.json(
          { error: "metal and albumId are required for catalogue uploads." },
          { status: 400 }
        );
      }

      const uploads = await Promise.all(
        files.map(async (file) => {
          const keys = generateCatalogueObjectKeys({
            metal,
            albumId,
            filename: file.filename,
            contentType: file.contentType,
            thumbContentType: file.thumbContentType,
          });

          const [originalUploadUrl, thumbUploadUrl] = await Promise.all([
            createPresignedPutUrl({
              key: keys.originalKey,
              contentType: file.contentType,
              expiresInSeconds: 300,
            }),
            createPresignedPutUrl({
              key: keys.thumbKey,
              contentType: file.thumbContentType,
              expiresInSeconds: 300,
            }),
          ]);

          return {
            clientId: file.clientId,
            filename: file.filename,
            originalKey: keys.originalKey,
            thumbKey: keys.thumbKey,
            originalUploadUrl,
            thumbUploadUrl,
            originalPublicUrl: mediaBaseUrl ? `${mediaBaseUrl}/${keys.originalKey}` : "",
            thumbPublicUrl: mediaBaseUrl ? `${mediaBaseUrl}/${keys.thumbKey}` : "",
          };
        })
      );

      return NextResponse.json({
        expiresInSeconds: 300,
        uploads,
      });
    }

    // Site banner / category cover single or small batch upload
    const uploads = await Promise.all(
      files.map(async (file) => {
        const key = generateSiteAssetKey(file.filename, file.contentType);
        const originalUploadUrl = await createPresignedPutUrl({
          key,
          contentType: file.contentType,
          expiresInSeconds: 300,
        });
        return {
          clientId: file.clientId,
          filename: file.filename,
          originalKey: key,
          thumbKey: key,
          originalUploadUrl,
          thumbUploadUrl: originalUploadUrl,
          originalPublicUrl: mediaBaseUrl ? `${mediaBaseUrl}/${key}` : "",
          thumbPublicUrl: mediaBaseUrl ? `${mediaBaseUrl}/${key}` : "",
        };
      })
    );

    return NextResponse.json({ expiresInSeconds: 300, uploads });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to prepare S3 upload URLs.";
    console.error("Presign batch error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

