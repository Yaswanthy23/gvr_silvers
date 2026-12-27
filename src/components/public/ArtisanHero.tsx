import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { HeroCraftConfig } from "@/lib/types";
import { AnimatedJewelleryBackground } from "./AnimatedJewelleryBackground";

interface ArtisanHeroProps {
  config: HeroCraftConfig;
}

/**
 * Strict 65% / 35% Two-Column Hero Layout for GVR Gold & Silver:
 *
 * LeftHeroContainer (65fr):
 *   - AnimatedJewelleryBackground (z-0, full-bleed alternating Gold & Silver photos)
 *   - DarkOverlay (z-10, rich burgundy/chocolate scrim guaranteeing razor-sharp readability)
 *   - HeroContent (z-20, branding, headline, quotation, Gold & Silver CTAs, purity tags)
 *
 * RightHeroContainer (35fr):
 *   - Authentic South Indian goldsmith photograph
 *   - Deep burgundy "THE ART OF HANDMADE" specialist panel
 */
export function ArtisanHero({ config }: ArtisanHeroProps) {
  return (
    <section
      aria-label="GVR Gold and Silver Hero Showcase"
      className="w-full bg-[#FAF4EB] border-b border-[#C89D58]/35"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-7">
        <div className="grid grid-cols-1 lg:grid-cols-[65fr_35fr] gap-5 lg:gap-6 items-stretch lg:min-h-[calc(100svh-8.5rem)]">
          {/* ===========================================================
              LEFT HERO CONTAINER (65%) — Full-Area Animated Jewellery BG
             =========================================================== */}
          <div className="relative flex items-center overflow-hidden rounded-2xl border border-[#C89D58]/50 bg-[#23070B] shadow-[0_24px_60px_-24px_rgba(38,8,12,0.55)] min-h-[460px] sm:min-h-[500px] lg:min-h-0">
            {/* Layer 1: Full-Area Rotating Gold & Silver Jewellery Background (z-0) */}
            <AnimatedJewelleryBackground />

            {/* Layer 2: Rich Deep Burgundy / Chocolate Gradient Scrim Overlay (z-10) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#24060A]/94 via-[#2D090E]/78 to-[#1F080A]/30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#1C0508]/75 via-transparent to-[#24060A]/35"
            />

            {/* Layer 3: Foreground HeroContent (z-20) */}
            <div className="relative z-20 w-full px-7 sm:px-11 lg:px-14 py-12 sm:py-16">
              <div className="max-w-xl flex flex-col items-start">
                <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFC084]">
                  <span className="inline-block h-px w-8 bg-[#C89D58]" />
                  <span>GVR Gold &amp; Silver</span>
                </p>

                <h1 className="mt-5 font-display text-4xl sm:text-5xl xl:text-[62px] font-medium leading-[1.05] tracking-[-0.01em] text-[#FAF4EB] text-balance drop-shadow-sm">
                  {config.headline || "Timeless Artistry,"}
                  <span className="block mt-1 font-normal italic text-[#DFC084]">
                    {config.headlineAccent || "Shaped by Hand."}
                  </span>
                </h1>

                <div className="mt-5 h-px w-24 bg-gradient-to-r from-[#C89D58] to-transparent" />

                <blockquote className="mt-5 max-w-lg text-sm sm:text-base leading-relaxed text-[#FAF4EB]/92 drop-shadow-xs">
                  &ldquo;Every ornament carries a story of craftsmanship, tradition and timeless beauty. Discover jewellery shaped by hand and created to be cherished.&rdquo;
                </blockquote>

                {/* Equal-Height Gold & Silver Collection Buttons */}
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-md">
                  <Link
                    href="/gold"
                    className="group inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-gradient-to-r from-[#DFC084] via-[#C89D58] to-[#B2843E] px-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#240B0D] shadow-md hover:brightness-110 transition"
                  >
                    <span>Gold Collection</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </Link>

                  <Link
                    href="/silver"
                    className="group inline-flex h-12 items-center justify-center gap-2 rounded-sm border border-[#DFC084]/85 bg-[#23070B]/55 px-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF4EB] backdrop-blur-xs hover:bg-[#FAF4EB] hover:text-[#360C11] transition"
                  >
                    <span>Silver Collection</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>

                {/* Hallmark & Purity Information */}
                <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#DFC084]/92">
                  <span>92% Handmade Gold</span>
                  <span className="h-1 w-1 rotate-45 bg-[#C89D58]" aria-hidden="true" />
                  <span>BIS Hallmarked</span>
                  <span className="h-1 w-1 rotate-45 bg-[#C89D58]" aria-hidden="true" />
                  <span>Pure Silver</span>
                </div>
              </div>
            </div>
          </div>

          {/* ===========================================================
              RIGHT HERO CONTAINER (35%) — Craftsman Photo + Specialist Panel
             =========================================================== */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#C89D58]/55 bg-[#4A1219] shadow-[0_24px_60px_-24px_rgba(54,12,17,0.5)] min-w-0">
            {/* Authentic South Indian Goldsmith Photograph (Unchanged) */}
            <div
              data-gvr-artisan-target
              className="relative flex-1 min-h-[280px] sm:min-h-[340px] lg:min-h-0 w-full overflow-hidden bg-[#260D0A]"
            >
              <img
                src="/images/artisan-poster.jpg"
                alt="Traditional South Indian goldsmith carefully crafting a handmade gold necklace"
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-[center_20%]"
              />
            </div>

            {/* Deep Burgundy Handmade Specialist Branding Panel (Unchanged) */}
            <div className="bg-[#4A1219] border-t border-[#C89D58]/40 px-6 py-6 sm:px-7 sm:py-7 text-left shrink-0">
              <p className="inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFC084]">
                <span className="inline-block h-px w-6 bg-[#C89D58]" />
                <span>Traditional Craftsmanship</span>
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-[26px] font-semibold uppercase tracking-[0.06em] text-[#DFC084] leading-tight">
                The Art of Handmade
              </h2>
              <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[#FAF4EB]/88">
                Specialists in handcrafted gold and silver jewellery, combining traditional South Indian craftsmanship with timeless designs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
