export type MetalType = "gold" | "silver";
export type PublishStatus = "published" | "draft";

export interface CategoryRecord {
  id: string;
  metal: MetalType;
  name: string;
  slug: string;
  description: string;
  coverImageKey?: string;
  coverThumbKey?: string;
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  albumCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AlbumRecord {
  id: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  metal: MetalType;
  title: string;
  slug: string;
  description: string;
  coverImageKey?: string;
  coverThumbKey?: string;
  status: PublishStatus;
  sortOrder: number;
  isFeatured: boolean;
  designCount: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DesignImageRecord {
  id: string;
  designId: string;
  albumId: string;
  metal: MetalType;
  originalKey: string;
  thumbKey: string;
  altText: string;
  contentType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: string;
}

export interface DesignSummaryRecord {
  id: string;
  albumId: string;
  albumTitle?: string;
  albumSlug?: string;
  categoryId: string;
  categoryName?: string;
  metal: MetalType;
  title: string;
  designCode: string;
  slug: string;
  purity?: string;
  weightApprox?: string;
  description: string;
  status: PublishStatus;
  sortOrder: number;
  isFeatured: boolean;
  primaryImageKey: string;
  primaryThumbKey: string;
  imageCount: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DesignDetailRecord extends DesignSummaryRecord {
  images: DesignImageRecord[];
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  highlight: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageKeyOrUrl: string;
  metal?: MetalType;
}

export interface TrustPillar {
  title: string;
  description: string;
  icon: "award" | "sparkles" | "message" | "shield";
}

export interface HeroCraftConfig {
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  description: string;
  goldCtaLabel: string;
  silverCtaLabel: string;
  videoMp4KeyOrUrl: string;
  videoWebmKeyOrUrl: string;
  posterImageKeyOrUrl: string;
  videoCaption: string;
  videoAlt: string;
}

export interface HomepageConfig {
  announcementText: string;
  heroCraft?: HeroCraftConfig;
  heroSlides: HeroSlide[];
  featuredSectionTitle: string;
  featuredSectionSubtitle: string;
  goldBannerTitle: string;
  goldBannerSubtitle: string;
  goldBannerImage: string;
  silverBannerTitle: string;
  silverBannerSubtitle: string;
  silverBannerImage: string;
  galleryHeading: string;
  gallerySubheading: string;
  trustPillars: TrustPillar[];
  updatedAt: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  phoneNumber: string;
  email: string;
  address: string;
  cityState: string;
  storeHours: string;
  instagramHandle: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  footerAbout: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface AdminSession {
  email: string;
  issuedAt: number;
  expiresAt: number;
}

