import type { MetalType, PublishStatus } from "../types";
import { padSortOrder } from "../utils";

/**
 * Single-Table DynamoDB Key Builders for `gvr-catalogue`.
 *
 * Indexes used:
 *  - Base table: PK (String), SK (String)
 *  - GSI1: GSI1PK (String), GSI1SK (String) — Slug lookups & category-album listings & featured designs
 *  - GSI2: GSI2PK (String), GSI2SK (String) — Category ID lookup & metal/status browse feeds
 */
export const Keys = {
  // Singleton configs
  siteSettings: () => ({ PK: "CONFIG", SK: "SITE" }),
  homepageConfig: () => ({ PK: "CONFIG", SK: "HOMEPAGE" }),

  // Categories
  category: (metal: MetalType, categoryId: string) => ({
    PK: `METAL#${metal}`,
    SK: `CATEGORY#${categoryId}`,
  }),
  categoryPrefix: (metal: MetalType) => ({
    PK: `METAL#${metal}`,
    SKPrefix: "CATEGORY#",
  }),
  categoryGsi1: (metal: MetalType, slug: string) => ({
    GSI1PK: `SLUG#CAT#${metal}#${slug}`,
    GSI1SK: "META",
  }),
  categoryGsi2: (categoryId: string) => ({
    GSI2PK: `CAT_ID#${categoryId}`,
    GSI2SK: "META",
  }),

  // Albums
  albumMeta: (albumId: string) => ({
    PK: `ALBUM#${albumId}`,
    SK: "META",
  }),
  albumSlugAlias: (slug: string) => ({
    PK: `ALBUM_SLUG#${slug}`,
    SK: "META",
  }),
  albumGsi1: (categoryId: string, status: PublishStatus, sortOrder: number, albumId: string) => ({
    GSI1PK: `CAT#${categoryId}`,
    GSI1SK: `ALBUM#${status}#${padSortOrder(sortOrder)}#${albumId}`,
  }),
  albumGsi2: (metal: MetalType, status: PublishStatus, sortOrder: number, albumId: string) => ({
    GSI2PK: `ALBUMS#${metal}`,
    GSI2SK: `${status}#${padSortOrder(sortOrder)}#${albumId}`,
  }),
  featuredAlbum: (sortOrder: number, albumId: string) => ({
    PK: "FEATURED#ALBUM",
    SK: `${padSortOrder(sortOrder)}#${albumId}`,
  }),
  featuredAlbumPk: "FEATURED#ALBUM",

  // Designs (summary inside Album partition + detail + image items in Design partition)
  designInAlbum: (albumId: string, designId: string) => ({
    PK: `ALBUM#${albumId}`,
    SK: `DESIGN#${designId}`,
  }),
  designInAlbumPrefix: (albumId: string) => ({
    PK: `ALBUM#${albumId}`,
    SKPrefix: "DESIGN#",
  }),
  designSummaryGsi1: (slug: string) => ({
    GSI1PK: `DESIGN_SLUG#${slug}`,
    GSI1SK: "META",
  }),
  designSummaryGsi2: (
    metal: MetalType,
    status: PublishStatus,
    sortOrder: number,
    designId: string
  ) => ({
    GSI2PK: `DESIGNS#${metal}`,
    GSI2SK: `${status}#${padSortOrder(sortOrder)}#${designId}`,
  }),

  designMeta: (designId: string) => ({
    PK: `DESIGN#${designId}`,
    SK: "META",
  }),
  featuredDesignGsi1: (sortOrder: number, designId: string) => ({
    GSI1PK: "FEATURED#DESIGN",
    GSI1SK: `${padSortOrder(sortOrder)}#${designId}`,
  }),

  // Images under a Design partition
  designImage: (designId: string, sortOrder: number, imageId: string) => ({
    PK: `DESIGN#${designId}`,
    SK: `IMG#${padSortOrder(sortOrder)}#${imageId}`,
  }),
  designImagePrefix: (designId: string) => ({
    PK: `DESIGN#${designId}`,
    SKPrefix: "IMG#",
  }),
};

export const TABLE_INDEXES = {
  GSI1: "GSI1",
  GSI2: "GSI2",
} as const;

