import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { AlbumCard } from "@/components/public/AlbumCard";
import { ArtisanHero } from "@/components/public/ArtisanHero";
import { DesignCard } from "@/components/public/DesignCard";
import { MetalCategoryTabs } from "@/components/public/MetalCategoryTabs";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { loadHomePageData } from "@/lib/db/catalogue.service";
import { DEFAULT_HOMEPAGE_CONFIG } from "@/lib/db/defaults";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const {
    homepage,
    goldCategories,
    silverCategories,
    featuredAlbums,
    featuredDesigns,
  } = await loadHomePageData();

  return (
    <div className="bg-[#FAF4EB]">
      {/* 1. Unified "The Art of Handmade" Hero with Custom Jewellery Illustration */}
      <ArtisanHero config={homepage.heroCraft ?? DEFAULT_HOMEPAGE_CONFIG.heroCraft!} />

      {/* 2. Gold / Silver Category Tabs (Gold default; fetches Silver categories on switch) */}
      <MetalCategoryTabs
        initialGoldCategories={goldCategories}
        initialSilverCategories={silverCategories}
      />

      {/* 3. Signature Creations / Featured Albums & Designs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 lg:pb-20">
        <OrnamentalDivider label={homepage.featuredSectionTitle} />
        <p className="mt-3 text-center text-xs sm:text-sm text-[#6E5A52] max-w-xl mx-auto">
          {homepage.featuredSectionSubtitle}
        </p>

        {featuredDesigns.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {featuredDesigns.slice(0, 5).map((design) => (
              <DesignCard key={design.id} design={design} />
            ))}
          </div>
        ) : featuredAlbums.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredAlbums.slice(0, 4).map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#DEC9A7] bg-[#F4EADC] px-6 py-12 text-center">
            <p className="font-display text-2xl text-[#4A1219]">
              Curated Albums Launching Soon
            </p>
            <p className="mt-2 text-xs text-[#6E5A52] max-w-md mx-auto">
              Upload your Gold and Silver categories, albums, and bulk batches (up to 50 designs at once) from the GVR Admin Dashboard.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/gold"
                className="rounded-xl bg-[#4A1219] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF4EB]"
              >
                Gold Tab
              </Link>
              <Link
                href="/silver"
                className="rounded-xl border border-[#C89D58] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#4A1219]"
              >
                Silver Tab
              </Link>
            </div>
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 rounded-xl border border-[#4A1219] px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#4A1219] hover:bg-[#4A1219] hover:text-[#FAF4EB] transition"
          >
            Explore All Collections
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
