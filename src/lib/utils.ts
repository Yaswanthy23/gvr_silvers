import type { MetalType } from "./types";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function padSortOrder(order: number): string {
  const safe = Math.max(0, Math.min(999999, Math.floor(order || 0)));
  return String(safe).padStart(6, "0");
}

export function sanitizeFilename(filename: string): string {
  const base = filename
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "design";
}

export function titleFromFilename(filename: string): string {
  const cleaned = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "Jewellery Design";
  return cleaned
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function generateDesignCode(metal: MetalType, suffix: string): string {
  const prefix = metal === "gold" ? "GVR-G" : "GVR-S";
  return `${prefix}-${suffix.slice(0, 6).toUpperCase()}`;
}

export function buildWhatsAppUrl(
  phoneDigits: string,
  message: string
): string {
  const cleaned = phoneDigits.replace(/[^0-9]/g, "");
  const encoded = encodeURIComponent(message);
  if (!cleaned) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${cleaned}?text=${encoded}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isValidMetal(value: string): value is MetalType {
  return value === "gold" || value === "silver";
}

export function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

