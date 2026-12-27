import { createHash } from "node:crypto";

/**
 * Cloudinary Image-Storage Adapter (Initial Development / Future Drop-In).
 *
 * AWS S3 integration remains intact in `src/lib/aws/s3.ts` for production rollout later.
 * Never invent or hardcode Cloudinary credentials—configure them via environment variables:
 *   - NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
 *   - CLOUDINARY_CLOUD_NAME
 *   - CLOUDINARY_API_KEY
 *   - CLOUDINARY_API_SECRET
 */

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  quality?: "auto" | number;
  format?: "auto" | "webp" | "avif" | "jpg";
  crop?: "fill" | "limit" | "fit" | "scale";
}

export function getPublicCloudinaryCloudName(): string {
  return (
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    ""
  );
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    (process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Builds an optimised Cloudinary delivery URL with responsive transformations.
 * If a full external URL or local `/images/...` path is passed, returns it safely unchanged.
 */
export function buildCloudinaryUrl(
  publicIdOrUrl: string,
  options: CloudinaryTransformOptions = {}
): string {
  if (!publicIdOrUrl) return "";
  if (
    publicIdOrUrl.startsWith("/") ||
    publicIdOrUrl.startsWith("http://") ||
    publicIdOrUrl.startsWith("https://")
  ) {
    // Apply transformation injection only if it's already a Cloudinary delivery URL
    if (publicIdOrUrl.includes("res.cloudinary.com") && publicIdOrUrl.includes("/upload/")) {
      const transforms = buildTransformSegment(options);
      return publicIdOrUrl.replace("/upload/", `/upload/${transforms}/`);
    }
    return publicIdOrUrl;
  }

  const cloudName = getPublicCloudinaryCloudName();
  if (!cloudName) {
    return publicIdOrUrl;
  }

  const cleanId = publicIdOrUrl.replace(/^cloudinary:/, "").replace(/^\/+/, "");
  const transforms = buildTransformSegment(options);
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms}/${cleanId}`;
}

function buildTransformSegment(options: CloudinaryTransformOptions): string {
  const parts: string[] = [];
  parts.push(`f_${options.format ?? "auto"}`);
  parts.push(`q_${options.quality ?? "auto"}`);
  if (options.width) parts.push(`w_${options.width}`);
  if (options.height) parts.push(`h_${options.height}`);
  if (options.width || options.height) {
    parts.push(`c_${options.crop ?? "fill"}`);
  }
  return parts.join(",");
}

export interface CloudinarySignedUploadPayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  uploadUrl: string;
}

/**
 * Generates server-side SHA-1 signature parameters for direct browser-to-Cloudinary uploads.
 * Throws a clear configuration error if credentials are missing (never fakes uploads).
 */
export function signCloudinaryUploadParams(params: {
  folder: string;
  publicId?: string;
}): CloudinarySignedUploadPayload {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment variables."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signEntries: Array<[string, string | number]> = [
    ["folder", params.folder],
    ["timestamp", timestamp],
  ];
  if (params.publicId) {
    signEntries.push(["public_id", params.publicId]);
  }
  signEntries.sort((a, b) => a[0].localeCompare(b[0]));

  const toSign = `${signEntries.map(([k, v]) => `${k}=${v}`).join("&")}${apiSecret}`;
  const signature = createHash("sha1").update(toSign).digest("hex");

  return {
    cloudName,
    apiKey,
    timestamp,
    folder: params.folder,
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
  };
}

/**
 * Adapter entry point for future server-side Cloudinary uploads.
 * Refuses to report success when real credentials are not configured.
 */
export async function uploadToCloudinary(params: {
  fileDataUriOrUrl: string;
  folder: string;
  publicId?: string;
}): Promise<{ publicId: string; secureUrl: string; width: number; height: number }> {
  const signed = signCloudinaryUploadParams({
    folder: params.folder,
    publicId: params.publicId,
  });

  const form = new FormData();
  form.append("file", params.fileDataUriOrUrl);
  form.append("api_key", signed.apiKey);
  form.append("timestamp", String(signed.timestamp));
  form.append("folder", signed.folder);
  form.append("signature", signed.signature);
  if (params.publicId) {
    form.append("public_id", params.publicId);
  }

  const response = await fetch(signed.uploadUrl, {
    method: "POST",
    body: form,
  });
  const data = (await response.json()) as {
    public_id?: string;
    secure_url?: string;
    width?: number;
    height?: number;
    error?: { message?: string };
  };

  if (!response.ok || !data.secure_url || !data.public_id) {
    throw new Error(data.error?.message || "Cloudinary upload failed.");
  }

  return {
    publicId: data.public_id,
    secureUrl: data.secure_url,
    width: data.width ?? 0,
    height: data.height ?? 0,
  };
}
