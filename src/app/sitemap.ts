import type { MetadataRoute } from "next";
import { listAlbumsByMetal } from "@/lib/db/albums.repo";
import { listCategoriesByMetal } from "@/lib/db/categories.repo";
import { listDesignsByMetal } from "@/lib/db/designs.repo";
import { getSiteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const baseRoutes: MetadataRoute.Sitemap = [
    "",
    "/gold",
    "/silver",
    "/collections",
    "/about",
    "/contact",
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.8,
  }));

  try {
    const [goldCats, silverCats, goldAlbums, silverAlbums, goldDesigns, silverDesigns] =
      await Promise.all([
        listCategoriesByMetal("gold", { activeOnly: true }),
        listCategoriesByMetal("silver", { activeOnly: true }),
        listAlbumsByMetal("gold", { status: "published" }),
        listAlbumsByMetal("silver", { status: "published" }),
        listDesignsByMetal("gold", { status: "published", limit: 200 }),
        listDesignsByMetal("silver", { status: "published", limit: 200 }),
      ]);

    const catEntries = [...goldCats, ...silverCats].map((cat) => ({
      url: `${siteUrl}/${cat.metal}/${cat.slug}`,
      lastModified: new Date(cat.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.75,
    }));

    const albumEntries = [...goldAlbums, ...silverAlbums].map((album) => ({
      url: `${siteUrl}/albums/${album.slug}`,
      lastModified: new Date(album.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    const designEntries = [...goldDesigns, ...silverDesigns].map((design) => ({
      url: `${siteUrl}/designs/${design.slug}`,
      lastModified: new Date(design.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

    return [...baseRoutes, ...catEntries, ...albumEntries, ...designEntries];
  } catch {
    return baseRoutes;
  }
}

