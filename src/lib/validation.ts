import { z } from "zod";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_BATCH_UPLOAD_COUNT,
  MAX_IMAGE_SIZE_BYTES,
} from "./media";

export const metalSchema = z.enum(["gold", "silver"]);
export const statusSchema = z.enum(["published", "draft"]);

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid admin email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const categoryCreateSchema = z.object({
  metal: metalSchema,
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens.")
    .max(80)
    .optional(),
  description: z.string().trim().max(400).default(""),
  coverImageKey: z.string().trim().max(500).optional(),
  coverThumbKey: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999999).default(100),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const categoryUpdateSchema = categoryCreateSchema.partial().extend({
  metal: metalSchema,
});

export const albumCreateSchema = z.object({
  categoryId: z.string().trim().min(1).max(120),
  metal: metalSchema,
  title: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens.")
    .max(100)
    .optional(),
  description: z.string().trim().max(1000).default(""),
  coverImageKey: z.string().trim().max(500).optional(),
  coverThumbKey: z.string().trim().max(500).optional(),
  status: statusSchema.default("published"),
  sortOrder: z.coerce.number().int().min(0).max(999999).default(100),
  isFeatured: z.boolean().default(false),
  tags: z.array(z.string().trim().max(40)).max(20).default([]),
});

export const albumUpdateSchema = albumCreateSchema.partial();

export const designCreateSchema = z.object({
  albumId: z.string().trim().min(1).max(120),
  categoryId: z.string().trim().min(1).max(120),
  metal: metalSchema,
  title: z.string().trim().min(2).max(120),
  designCode: z.string().trim().min(2).max(40).optional(),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/)
    .max(120)
    .optional(),
  purity: z.string().trim().max(40).optional(),
  weightApprox: z.string().trim().max(40).optional(),
  description: z.string().trim().max(1200).default(""),
  status: statusSchema.default("published"),
  sortOrder: z.coerce.number().int().min(0).max(999999).default(100),
  isFeatured: z.boolean().default(false),
  primaryImageKey: z.string().trim().min(1).max(500),
  primaryThumbKey: z.string().trim().min(1).max(500),
  tags: z.array(z.string().trim().max(40)).max(20).default([]),
});

export const designUpdateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  designCode: z.string().trim().min(2).max(40).optional(),
  purity: z.string().trim().max(40).optional(),
  weightApprox: z.string().trim().max(40).optional(),
  description: z.string().trim().max(1200).optional(),
  status: statusSchema.optional(),
  sortOrder: z.coerce.number().int().min(0).max(999999).optional(),
  isFeatured: z.boolean().optional(),
  tags: z.array(z.string().trim().max(40)).max(20).optional(),
  primaryImageKey: z.string().trim().min(1).max(500).optional(),
  primaryThumbKey: z.string().trim().min(1).max(500).optional(),
});

export const presignFileSchema = z.object({
  clientId: z.string().trim().min(1).max(100),
  filename: z.string().trim().min(1).max(200),
  contentType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  sizeBytes: z.number().int().positive().max(MAX_IMAGE_SIZE_BYTES),
  thumbContentType: z.enum(["image/webp", "image/jpeg"]).default("image/webp"),
});

export const presignBatchSchema = z.object({
  purpose: z.enum(["catalogue", "site"]).default("catalogue"),
  metal: metalSchema.optional(),
  albumId: z.string().trim().max(120).optional(),
  files: z
    .array(presignFileSchema)
    .min(1, "Select at least 1 image.")
    .max(
      MAX_BATCH_UPLOAD_COUNT,
      `Maximum ${MAX_BATCH_UPLOAD_COUNT} images per upload batch.`
    ),
});

export const uploadedImageCommitItemSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  title: z.string().trim().min(1).max(120).optional(),
  designCode: z.string().trim().max(40).optional(),
  purity: z.string().trim().max(40).optional(),
  weightApprox: z.string().trim().max(40).optional(),
  description: z.string().trim().max(1200).optional(),
  originalKey: z.string().trim().min(1).max(500),
  thumbKey: z.string().trim().min(1).max(500),
  contentType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  sizeBytes: z.number().int().positive().max(MAX_IMAGE_SIZE_BYTES),
  width: z.number().int().positive().max(20000).optional(),
  height: z.number().int().positive().max(20000).optional(),
});

export const commitBatchUploadSchema = z.object({
  albumId: z.string().trim().min(1).max(120),
  mode: z.enum(["design_per_image", "attach_to_design"]).default("design_per_image"),
  targetDesignId: z.string().trim().max(120).optional(),
  status: statusSchema.default("published"),
  setFirstAsAlbumCover: z.boolean().default(false),
  images: z
    .array(uploadedImageCommitItemSchema)
    .min(1)
    .max(
      MAX_BATCH_UPLOAD_COUNT,
      `Maximum ${MAX_BATCH_UPLOAD_COUNT} images per upload batch.`
    ),
});

export const deleteMediaSchema = z.object({
  keys: z.array(z.string().trim().min(1).max(500)).min(1).max(100),
});

export const heroSlideSchema = z.object({
  id: z.string().trim().min(1).max(60),
  eyebrow: z.string().trim().max(80),
  title: z.string().trim().min(1).max(120),
  highlight: z.string().trim().max(120),
  subtitle: z.string().trim().max(260),
  ctaLabel: z.string().trim().min(1).max(50),
  ctaHref: z.string().trim().min(1).max(200),
  imageKeyOrUrl: z.string().trim().min(1).max(500),
  metal: metalSchema.optional(),
});

export const heroCraftSchema = z.object({
  eyebrow: z.string().trim().max(100),
  headline: z.string().trim().min(2).max(120),
  headlineAccent: z.string().trim().max(120),
  description: z.string().trim().min(10).max(360),
  goldCtaLabel: z.string().trim().min(2).max(40),
  silverCtaLabel: z.string().trim().min(2).max(40),
  videoMp4KeyOrUrl: z.string().trim().max(600).default(""),
  videoWebmKeyOrUrl: z.string().trim().max(600).default(""),
  posterImageKeyOrUrl: z.string().trim().min(1).max(600),
  videoCaption: z.string().trim().max(120).default(""),
  videoAlt: z.string().trim().max(260).default(""),
});

export const presignHeroVideoSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  contentType: z.enum(["video/mp4", "video/webm"]),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(25 * 1024 * 1024, "Hero video must be optimised and under 25 MB."),
});

export const homepageConfigSchema = z.object({
  announcementText: z.string().trim().max(160),
  heroCraft: heroCraftSchema.optional(),
  heroSlides: z.array(heroSlideSchema).min(1).max(6),
  featuredSectionTitle: z.string().trim().min(1).max(80),
  featuredSectionSubtitle: z.string().trim().max(200),
  goldBannerTitle: z.string().trim().min(1).max(80),
  goldBannerSubtitle: z.string().trim().max(200),
  goldBannerImage: z.string().trim().min(1).max(500),
  silverBannerTitle: z.string().trim().min(1).max(80),
  silverBannerSubtitle: z.string().trim().max(200),
  silverBannerImage: z.string().trim().min(1).max(500),
  galleryHeading: z.string().trim().min(1).max(80),
  gallerySubheading: z.string().trim().max(200),
  trustPillars: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(60),
        description: z.string().trim().max(160),
        icon: z.enum(["award", "sparkles", "message", "shield"]),
      })
    )
    .min(1)
    .max(6),
});

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().max(160),
  whatsappNumber: z.string().trim().max(25),
  whatsappDefaultMessage: z.string().trim().max(300),
  phoneNumber: z.string().trim().max(30),
  email: z.string().trim().email().or(z.literal("")),
  address: z.string().trim().max(300),
  cityState: z.string().trim().max(120),
  storeHours: z.string().trim().max(160),
  instagramHandle: z.string().trim().max(80),
  instagramUrl: z.string().trim().max(300),
  facebookUrl: z.string().trim().max(300),
  youtubeUrl: z.string().trim().max(300),
  footerAbout: z.string().trim().max(400),
  seoTitle: z.string().trim().min(2).max(120),
  seoDescription: z.string().trim().max(300),
});

