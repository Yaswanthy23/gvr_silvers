import { randomUUID } from "node:crypto";
import {
  DeleteObjectsCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getAwsRegion, getS3BucketName } from "../env";
import { extensionForMimeType } from "../media";
import type { MetalType } from "../types";
import { sanitizeFilename } from "../utils";

let cachedS3Client: S3Client | null = null;

export function getS3Client(): S3Client {
  if (cachedS3Client) return cachedS3Client;
  cachedS3Client = new S3Client({
    region: getAwsRegion(),
  });
  return cachedS3Client;
}

export function __setS3ClientForTest(client: S3Client | null): void {
  cachedS3Client = client;
}

export interface GeneratedKeyPair {
  originalKey: string;
  thumbKey: string;
}

/**
 * Generates collision-free, unguessable S3 object keys for originals and thumbnails.
 */
export function generateCatalogueObjectKeys(params: {
  metal: MetalType;
  albumId: string;
  filename: string;
  contentType: string;
  thumbContentType?: string;
}): GeneratedKeyPair {
  const timestamp = Date.now();
  const id = randomUUID();
  const cleanName = sanitizeFilename(params.filename);
  const origExt = extensionForMimeType(params.contentType);
  const thumbExt = extensionForMimeType(params.thumbContentType || "image/webp");
  const safeAlbumId = params.albumId.replace(/[^a-zA-Z0-9_-]/g, "");

  return {
    originalKey: `catalogue/${params.metal}/${safeAlbumId}/orig/${timestamp}-${id}-${cleanName}.${origExt}`,
    thumbKey: `catalogue/${params.metal}/${safeAlbumId}/thumb/${timestamp}-${id}-${cleanName}-thumb.${thumbExt}`,
  };
}

export function generateSiteAssetKey(filename: string, contentType: string): string {
  const timestamp = Date.now();
  const id = randomUUID();
  const cleanName = sanitizeFilename(filename);
  const ext = extensionForMimeType(contentType);
  return `site/banners/${timestamp}-${id}-${cleanName}.${ext}`;
}

export function generateHeroVideoKey(
  filename: string,
  contentType: "video/mp4" | "video/webm"
): string {
  const timestamp = Date.now();
  const id = randomUUID();
  const cleanName = sanitizeFilename(filename);
  const ext = contentType === "video/webm" ? "webm" : "mp4";
  return `site/hero/video/${timestamp}-${id}-${cleanName}.${ext}`;
}

export function isValidManagedS3Key(key: string): boolean {
  if (!key || key.includes("..") || key.startsWith("/")) return false;
  return key.startsWith("catalogue/") || key.startsWith("site/");
}

export async function createPresignedPutUrl(params: {
  key: string;
  contentType: string;
  expiresInSeconds?: number;
}): Promise<string> {
  if (!isValidManagedS3Key(params.key)) {
    throw new Error("Invalid S3 object key prefix.");
  }
  const bucket = getS3BucketName();
  const client = getS3Client();
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: params.key,
    ContentType: params.contentType,
    CacheControl: "public, max-age=31536000, immutable",
  });
  return getSignedUrl(client, command, {
    expiresIn: params.expiresInSeconds ?? 300, // 5 minutes short-lived URL
  });
}

export async function deleteS3Objects(keys: string[]): Promise<{ deleted: string[]; errors: string[] }> {
  const validKeys = keys.filter(isValidManagedS3Key);
  if (validKeys.length === 0) {
    return { deleted: [], errors: [] };
  }

  const bucket = getS3BucketName();
  const client = getS3Client();
  const command = new DeleteObjectsCommand({
    Bucket: bucket,
    Delete: {
      Objects: validKeys.map((Key) => ({ Key })),
      Quiet: false,
    },
  });

  const result = await client.send(command);
  return {
    deleted: (result.Deleted ?? []).map((item) => item.Key || "").filter(Boolean),
    errors: (result.Errors ?? []).map((err) => `${err.Key}: ${err.Message}`).filter(Boolean),
  };
}

