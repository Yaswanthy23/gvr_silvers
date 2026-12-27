import { ArrowRight, Award, Instagram, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { AlbumCard } from "@/components/public/AlbumCard";
import { ArtisanHero } from "@/components/public/ArtisanHero";
import { CategoryRingRow } from "@/components/public/CategoryRingRow";
import { CinematicIntro } from "@/components/public/CinematicIntro";
import { DesignCard } from "@/components/public/DesignCard";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { loadHomePageData } from "@/lib/db/catalogue.service";
import { DEFAULT_HOMEPAGE_CONFIG } from "@/lib/db/defaults";
import { resolveMediaUrl } from "@/lib/media";

export const dynamic = "force-dynamic";

function PillarIcon({ icon }: { icon: string }) {
  switch (icon) {
    case "award":
      return <Award className="h-7 w-7 text-[#95692B]" strokeWidth={1.5} />;
    case "sparkles":
      return <Sparkles className="h-7 w-7 text-[#95692B]" strokeWidth={1.5} />;
    case "message":
      return <MessageCircle className="h-7 w-7 text-[#95692B]" strokeWidth={1.5} />;
    default:
      return <ShieldCheck className="h-7 w-7 text-[#95692B]" strokeWidth={1.5} />;
  }
}

export default async function HomePage() {
  const {
    settings,
    homepage,
    goldCategories,
    silverCategories,
    featuredAlbums,
    featuredDesigns,
  } = await loadHomePageData();

  const showcaseCategories = [...goldCategories.slice(0, 3), ...silverCategories.slice(0, 2)];

  const galleryFallback = [
    { src: "/images/showcase-gold.jpg", label: "Temple Gold Craft" },
    { src: "/images/hero-gold-editorial.jpg", label: "Bridal Heritage" },
    { src: "/images/showcase-silver.jpg", label: "Pure Sterling Silver" },
    { src: "/images/gvr-logo.jpg", label: "GVR Gold & Silver" },
  ];

  const goldBannerImg = resolveMediaUrl(homepage.goldBannerImage) || "/images/showcase-gold.jpg";
  const silverBannerImg =
    resolveMediaUrl(homepage.silverBannerImage) || "/images/showcase-silver.jpg";

  return (
    <div className="bg-[#FAF4EB]">
      {/* 0. One-time per-session ~2.35s cinematic jewellery opening experience */}
      <CinematicIntro />

      {/* 1. Minimal Ivory Hero with Floating Rotating Gold & Silver Ornaments */}
      <ArtisanHero config={homepage.heroCraft ?? DEFAULT_HOMEPAGE_CONFIG.heroCraft!} />

      {/* 2. Circular Category Showcase Row */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-20">
        {showcaseCategories.length > 0 ? (
          <CategoryRingRow categories={showcaseCategories} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {[
              { name: "Bridal Harams", href: "/gold", img: "/images/showcase-gold.jpg" },
              { name: "Temple Necklaces", href: "/gold", img: "/images/hero-gold-editorial.jpg" },
              { name: "Gold Jhumkas", href: "/gold", img: "/images/showcase-gold.jpg" },
              { name: "Sterling Silver", href: "/silver", img: "/images/showcase-silver.jpg" },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="group flex flex-col items-center text-center"
              >
                <div className="h-32 w-32 sm:h-36 sm:w-36 rounded-full overflow-hidden gold-ring bg-[#4A1219] transition-transform duration-300 group-hover:scale-105">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="h-full w-full object-cover group-hover:scale-110 transition duration-500"
                  />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold uppercase tracking-[0.12em] text-[#4A1219]">
                  {item.name}
                </h3>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#6E5A52]">
                  View Collection <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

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
          <div className="mt-10 border border-[#DEC9A7] bg-[#F4EADC] px-6 py-12 text-center">
            <p className="font-display text-2xl text-[#4A1219]">
              Curated Albums Launching Soon
            </p>
            <p className="mt-2 text-xs text-[#6E5A52] max-w-md mx-auto">
              Upload your Gold and Silver categories, albums, and bulk batches (up to 50 designs at once) from the GVR Admin Dashboard.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/gold"
                className="bg-[#4A1219] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF4EB]"
              >
                Gold Tab
              </Link>
              <Link
                href="/silver"
                className="border border-[#C89D58] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#4A1219]"
              >
                Silver Tab
              </Link>
            </div>
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 border border-[#4A1219] px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#4A1219] hover:bg-[#4A1219] hover:text-[#FAF4EB] transition"
          >
            Explore All Collections
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 4. Champagne Sand Trust & Craftsmanship Strip */}
      <section className="bg-[#EBDCC6] border-y border-[#DEC9A7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {homepage.trustPillars.map((pillar) => (
            <div key={pillar.title} className="flex flex-col items-center text-center px-3">
              <div className="mb-3">
                <PillarIcon icon={pillar.icon} />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A1219]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-xs text-[#6E5A52] leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Split Gold & Silver Heritage Banner (Matches Reference Template Dual Band) */}
      <section className="grid grid-cols-1 md:grid-cols-2">
        {/* Gold Collection Card */}
        <Link
          href="/gold"
          className="group relative min-h-[320px] sm:min-h-[380px] overflow-hidden bg-[#4A1219] flex items-center"
        >
          <img
            src={goldBannerImg}
            alt={homepage.goldBannerTitle}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#360C11]/92 via-[#4A1219]/75 to-[#4A1219]/25" />
          <div className="relative z-10 max-w-md px-8 sm:px-14 py-12">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#DFC084] font-semibold">
              GVR Fine Heritage
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl text-[#FAF4EB] font-medium">
              {homepage.goldBannerTitle}
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#FAF4EB]/85 leading-relaxed">
              {homepage.goldBannerSubtitle}
            </p>
            <span className="mt-6 inline-flex items-center gap-2 bg-[#C89D58] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#2E1A18] group-hover:bg-[#DFC084] transition">
              Discover Gold
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>

        {/* Silver Collection Card */}
        <Link
          href="/silver"
          className="group relative min-h-[320px] sm:min-h-[380px] overflow-hidden bg-[#362019] flex items-center"
        >
          <img
            src={silverBannerImg}
            alt={homepage.silverBannerTitle}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2E1A18]/92 via-[#3D241C]/75 to-[#3D241C]/25" />
          <div className="relative z-10 max-w-md px-8 sm:px-14 py-12">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#DFC084] font-semibold">
              Pure Sterling Elegance
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl text-[#FAF4EB] font-medium">
              {homepage.silverBannerTitle}
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#FAF4EB]/85 leading-relaxed">
              {homepage.silverBannerSubtitle}
            </p>
            <span className="mt-6 inline-flex items-center gap-2 bg-[#C89D58] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#2E1A18] group-hover:bg-[#DFC084] transition">
              Discover Silver
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      </section>

      {/* 6. Curated Showcase / Gallery Band */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-20">
        <OrnamentalDivider label={homepage.galleryHeading} />
        <p className="mt-3 text-center text-xs text-[#6E5A52]">{homepage.gallerySubheading}</p>

        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          {featuredDesigns.length >= 4
            ? featuredDesigns.slice(0, 4).map((design) => (
                <Link
                  key={design.id}
                  href={`/designs/${design.slug}`}
                  className="group relative aspect-square overflow-hidden border border-[#DEC9A7] bg-[#360C11]"
                >
                  <img
                    src={resolveMediaUrl(design.primaryThumbKey || design.primaryImageKey)}
                    alt={design.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </Link>
              ))
            : galleryFallback.map((tile) => (
                <div
                  key={tile.label}
                  className="group relative aspect-square overflow-hidden border border-[#DEC9A7] bg-[#FAF4EB]"
                >
                  <img
                    src={tile.src}
                    alt={tile.label}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
              ))}
        </div>

        <div className="mt-8 text-center">
          <a
            href={settings.instagramUrl || "/collections"}
            target={settings.instagramUrl ? "_blank" : undefined}
            rel={settings.instagramUrl ? "noopener noreferrer" : undefined}
            className="inline-flex items-center gap-2 border border-[#DEC9A7] bg-[#F4EADC] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#4A1219] hover:border-[#C89D58] transition"
          >
            <Instagram className="h-4 w-4 text-[#95692B]" />
            <span>{settings.instagramHandle || "@gvrgoldandsilver"}</span>
          </a>
        </div>
      </section>
    </div>
  );
}

