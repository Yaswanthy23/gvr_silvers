import { cache } from "react";
import { isDynamoRuntimeConfigured } from "../env";
import type {
  AlbumRecord,
  CategoryRecord,
  DesignDetailRecord,
  DesignSummaryRecord,
  HomepageConfig,
  MetalType,
  SiteSettings,
} from "../types";
import {
  getAlbumBySlug,
  listAlbumsByCategory,
  listAlbumsByMetal,
  listFeaturedAlbums,
} from "./albums.repo";
import { getCategoryBySlug, listCategoriesByMetal } from "./categories.repo";
import { DEFAULT_HOMEPAGE_CONFIG, DEFAULT_SITE_SETTINGS } from "./defaults";
import {
  getAlbumWithDesigns,
  getDesignBySlug,
  listDesignsByMetal,
  listFeaturedDesigns,
} from "./designs.repo";
import {
  getSampleAlbumBySlug,
  getSampleAlbumsByCategory,
  getSampleAlbumsByMetal,
  getSampleCategories,
  getSampleCategoryBySlug,
  getSampleDesignBySlug,
  getSampleDesignsByAlbum,
  getSampleDesignsByMetal,
  getSampleFeaturedDesigns,
} from "./sampleCatalogue";
import { getHomepageConfig, getSiteSettings } from "./settings.repo";

export interface HomePageData {
  settings: SiteSettings;
  homepage: HomepageConfig;
  goldCategories: CategoryRecord[];
  silverCategories: CategoryRecord[];
  featuredAlbums: AlbumRecord[];
  featuredDesigns: DesignSummaryRecord[];
  usingSampleData?: boolean;
}

/**
 * In-memory circuit breaker: if DynamoDB fails (unreachable endpoint, missing creds,
 * network hiccup), skip retrying for 60s so every navigation stays instant instead
 * of stalling on AWS SDK credential/retry timeouts.
 */
const DYNAMO_COOLDOWN_MS = 60_000;
let dynamoCooldownUntil = 0;

function shouldQueryDynamo(): boolean {
  if (!isDynamoRuntimeConfigured()) return false;
  return Date.now() >= dynamoCooldownUntil;
}

function tripDynamoCooldown(): void {
  dynamoCooldownUntil = Date.now() + DYNAMO_COOLDOWN_MS;
}

function getSampleHomePageData(): HomePageData {
  return {
    settings: DEFAULT_SITE_SETTINGS,
    homepage: DEFAULT_HOMEPAGE_CONFIG,
    goldCategories: getSampleCategories("gold"),
    silverCategories: getSampleCategories("silver"),
    featuredAlbums: getSampleAlbumsByMetal("gold").filter((a) => a.isFeatured),
    featuredDesigns: getSampleFeaturedDesigns(5),
    usingSampleData: true,
  };
}

/**
 * Request-memoized site settings loader shared by PublicLayout and child routes
 * so settings are queried at most once per navigation.
 */
export const safeGetSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!shouldQueryDynamo()) {
    return DEFAULT_SITE_SETTINGS;
  }
  try {
    return await getSiteSettings();
  } catch {
    tripDynamoCooldown();
    return DEFAULT_SITE_SETTINGS;
  }
});

/**
 * Loads homepage data using parallel DynamoDB Query/GetItem operations (zero Scan).
 * Short-circuits instantly to the demonstration 10-Gold / 11-Silver catalogue when
 * DynamoDB is not configured locally or temporarily unreachable.
 */
export async function loadHomePageData(): Promise<HomePageData> {
  if (!shouldQueryDynamo()) {
    return getSampleHomePageData();
  }

  try {
    const [
      settings,
      homepage,
      goldCategories,
      silverCategories,
      featuredAlbums,
      featuredDesigns,
    ] = await Promise.all([
      safeGetSiteSettings(),
      getHomepageConfig(),
      listCategoriesByMetal("gold", { activeOnly: true }),
      listCategoriesByMetal("silver", { activeOnly: true }),
      listFeaturedAlbums(8),
      listFeaturedDesigns(10),
    ]);

    const hasLiveCatalogue =
      goldCategories.length > 0 || silverCategories.length > 0;

    if (!hasLiveCatalogue) {
      return {
        settings,
        homepage,
        goldCategories: getSampleCategories("gold"),
        silverCategories: getSampleCategories("silver"),
        featuredAlbums: getSampleAlbumsByMetal("gold").filter((a) => a.isFeatured),
        featuredDesigns: getSampleFeaturedDesigns(5),
        usingSampleData: true,
      };
    }

    return {
      settings,
      homepage,
      goldCategories,
      silverCategories,
      featuredAlbums,
      featuredDesigns,
    };
  } catch {
    tripDynamoCooldown();
    return getSampleHomePageData();
  }
}

export async function loadMetalLandingData(metal: MetalType): Promise<{
  categories: CategoryRecord[];
  albums: AlbumRecord[];
  designs: DesignSummaryRecord[];
  settings: SiteSettings;
}> {
  if (!shouldQueryDynamo()) {
    return {
      categories: getSampleCategories(metal),
      albums: getSampleAlbumsByMetal(metal),
      designs: getSampleDesignsByMetal(metal),
      settings: DEFAULT_SITE_SETTINGS,
    };
  }

  try {
    const [categories, albums, designs, settings] = await Promise.all([
      listCategoriesByMetal(metal, { activeOnly: true }),
      listAlbumsByMetal(metal, { status: "published", limit: 60 }),
      listDesignsByMetal(metal, { status: "published", limit: 24 }),
      safeGetSiteSettings(),
    ]);
    if (categories.length === 0 && albums.length === 0) {
      return {
        categories: getSampleCategories(metal),
        albums: getSampleAlbumsByMetal(metal),
        designs: getSampleDesignsByMetal(metal),
        settings,
      };
    }
    return { categories, albums, designs, settings };
  } catch {
    tripDynamoCooldown();
    return {
      categories: getSampleCategories(metal),
      albums: getSampleAlbumsByMetal(metal),
      designs: getSampleDesignsByMetal(metal),
      settings: DEFAULT_SITE_SETTINGS,
    };
  }
}

export async function loadCategoryPageData(metal: MetalType, categorySlug: string) {
  if (!shouldQueryDynamo()) {
    const sampleCat = getSampleCategoryBySlug(metal, categorySlug);
    return {
      category: sampleCat,
      albums: sampleCat ? getSampleAlbumsByCategory(sampleCat.id) : [],
      settings: DEFAULT_SITE_SETTINGS,
      allCategories: getSampleCategories(metal),
    };
  }

  try {
    const [category, settings, allCategories] = await Promise.all([
      getCategoryBySlug(metal, categorySlug),
      safeGetSiteSettings(),
      listCategoriesByMetal(metal, { activeOnly: true }),
    ]);
    if (!category) {
      const sampleCat = getSampleCategoryBySlug(metal, categorySlug);
      if (sampleCat) {
        return {
          category: sampleCat,
          albums: getSampleAlbumsByCategory(sampleCat.id),
          settings,
          allCategories:
            allCategories.length > 0 ? allCategories : getSampleCategories(metal),
        };
      }
      return { category: null, albums: [], settings, allCategories };
    }
    const albums = await listAlbumsByCategory(category.id, { status: "published" });
    return { category, albums, settings, allCategories };
  } catch {
    tripDynamoCooldown();
    const sampleCat = getSampleCategoryBySlug(metal, categorySlug);
    return {
      category: sampleCat,
      albums: sampleCat ? getSampleAlbumsByCategory(sampleCat.id) : [],
      settings: DEFAULT_SITE_SETTINGS,
      allCategories: getSampleCategories(metal),
    };
  }
}

export async function loadAlbumPageData(slug: string): Promise<{
  album: AlbumRecord | null;
  designs: DesignSummaryRecord[];
  settings: SiteSettings;
}> {
  if (!shouldQueryDynamo()) {
    const sampleAlbum = getSampleAlbumBySlug(slug);
    return {
      album: sampleAlbum,
      designs: sampleAlbum ? getSampleDesignsByAlbum(sampleAlbum.id) : [],
      settings: DEFAULT_SITE_SETTINGS,
    };
  }

  try {
    const [album, settings] = await Promise.all([getAlbumBySlug(slug), safeGetSiteSettings()]);
    if (!album || album.status !== "published") {
      const sampleAlbum = getSampleAlbumBySlug(slug);
      if (sampleAlbum) {
        return {
          album: sampleAlbum,
          designs: getSampleDesignsByAlbum(sampleAlbum.id),
          settings,
        };
      }
      return { album: null, designs: [], settings };
    }
    const { designs } = await getAlbumWithDesigns(album.id, { publishedOnly: true });
    return { album, designs, settings };
  } catch {
    tripDynamoCooldown();
    const sampleAlbum = getSampleAlbumBySlug(slug);
    return {
      album: sampleAlbum,
      designs: sampleAlbum ? getSampleDesignsByAlbum(sampleAlbum.id) : [],
      settings: DEFAULT_SITE_SETTINGS,
    };
  }
}

export async function loadDesignPageData(slug: string): Promise<{
  design: DesignDetailRecord | null;
  relatedDesigns: DesignSummaryRecord[];
  settings: SiteSettings;
}> {
  if (!shouldQueryDynamo()) {
    const sampleDesign = getSampleDesignBySlug(slug);
    return {
      design: sampleDesign,
      relatedDesigns: sampleDesign
        ? getSampleDesignsByAlbum(sampleDesign.albumId).filter(
            (i) => i.id !== sampleDesign.id
          )
        : [],
      settings: DEFAULT_SITE_SETTINGS,
    };
  }

  try {
    const [design, settings] = await Promise.all([getDesignBySlug(slug), safeGetSiteSettings()]);
    if (!design || design.status !== "published") {
      const sampleDesign = getSampleDesignBySlug(slug);
      if (sampleDesign) {
        const related = getSampleDesignsByAlbum(sampleDesign.albumId).filter(
          (i) => i.id !== sampleDesign.id
        );
        return { design: sampleDesign, relatedDesigns: related, settings };
      }
      return { design: null, relatedDesigns: [], settings };
    }
    const { designs } = await getAlbumWithDesigns(design.albumId, { publishedOnly: true });
    const relatedDesigns = designs.filter((item) => item.id !== design.id).slice(0, 8);
    return { design, relatedDesigns, settings };
  } catch {
    tripDynamoCooldown();
    const sampleDesign = getSampleDesignBySlug(slug);
    return {
      design: sampleDesign,
      relatedDesigns: sampleDesign
        ? getSampleDesignsByAlbum(sampleDesign.albumId).filter(
            (i) => i.id !== sampleDesign.id
          )
        : [],
      settings: DEFAULT_SITE_SETTINGS,
    };
  }
}
