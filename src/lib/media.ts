/**
 * Resolves a local asset path, Cloudinary public ID/URL, or AWS S3 object key
 * into a displayable, optimised media URL.
 * Safe to use in both Server and Client Components.
 */
export function resolveMediaUrl(
  keyOrUrl?: string | null,
  options?: { width?: number }
): string {
  if (!keyOrUrl) return "";
  if (keyOrUrl.startsWith("cloudinary:")) {
    const cloudName =
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || "";
    const cleanId = keyOrUrl.slice("cloudinary:".length).replace(/^\/+/, "");
    if (!cloudName) return "";
    const w = options?.width ? `,w_${options.width},c_fill` : "";
    return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto${w}/${cleanId}`;
  }
  if (keyOrUrl.includes("res.cloudinary.com") && keyOrUrl.includes("/upload/")) {
    const w = options?.width ? `,w_${options.width},c_fill` : "";
    return keyOrUrl.replace("/upload/", `/upload/f_auto,q_auto${w}/`);
  }
  if (
    keyOrUrl.startsWith("http://") ||
    keyOrUrl.startsWith("https://") ||
    keyOrUrl.startsWith("/")
  ) {
    return keyOrUrl;
  }
  const base = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "").replace(/\/+$/, "");
  const cleanKey = keyOrUrl.replace(/^\/+/, "");
  if (!base) {
    return `/${cleanKey}`;
  }
  return `${base}/${cleanKey}`;
}

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_BATCH_UPLOAD_COUNT = 50;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function extensionForMimeType(contentType: string): string {
  switch (contentType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    default:
      return "jpg";
  }
}

/**
 * Generates an optimized WebP thumbnail in the browser using HTML5 Canvas.
 * Offloads CPU work from Amplify SSR compute and keeps S3 reads ultra-fast.
 */
export async function createThumbnailBlob(
  file: File,
  maxWidth = 640,
  quality = 0.8
): Promise<{ blob: Blob; contentType: string; width: number; height: number }> {
  const imageBitmap = await createImageBitmap(file);
  try {
    const scale = imageBitmap.width > maxWidth ? maxWidth / imageBitmap.width : 1;
    const width = Math.max(1, Math.round(imageBitmap.width * scale));
    const height = Math.max(1, Math.round(imageBitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Unable to initialize canvas context for thumbnail generation.");
    }
    ctx.drawImage(imageBitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), "image/webp", quality)
    );

    if (blob) {
      return { blob, contentType: "image/webp", width: imageBitmap.width, height: imageBitmap.height };
    }

    const fallbackBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), "image/jpeg", quality)
    );
    if (!fallbackBlob) {
      throw new Error("Failed to encode thumbnail image.");
    }
    return {
      blob: fallbackBlob,
      contentType: "image/jpeg",
      width: imageBitmap.width,
      height: imageBitmap.height,
    };
  } finally {
    imageBitmap.close();
  }
}

