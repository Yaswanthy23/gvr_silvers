"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { resolveMediaUrl } from "@/lib/media";

export interface GoldShowcaseSlide {
  slug: string;
  name: string;
  label: string;
  image: string;
}

const ROTATE_INTERVAL_MS = 3600;

/**
 * Automatic rotating handmade gold jewellery showcase beside the artisan photograph.
 * Displays each of the 10 Gold categories smoothly with fade + subtle scale transitions,
 * preloads only the next image, pauses on hover/interaction, and respects reduced motion.
 */
export function GoldJewelleryShowcase({ slides }: { slides: GoldShowcaseSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || paused || reducedMotion) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, ROTATE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slides.length, paused, reducedMotion]);

  // Preload only the next slide image to keep homepage lightweight
  useEffect(() => {
    if (slides.length <= 1) return;
    const nextIdx = (activeIndex + 1) % slides.length;
    const nextSlide = slides[nextIdx];
    if (!nextSlide) return;
    const img = new window.Image();
    img.src = resolveMediaUrl(nextSlide.image, { width: 640 });
  }, [activeIndex, slides]);

  if (slides.length === 0) return null;

  const current = slides[activeIndex] ?? slides[0];
  const goPrev = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };
  const goNext = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="flex flex-col h-full w-full min-w-0"
      aria-label="Rotating Gold Jewellery Showcase"
    >
      {/* Clean Ivory Framed Jewellery Display Card */}
      <div className="relative flex-1 min-h-[260px] sm:min-h-[300px] aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#C89D58]/70 bg-[#F7F1E6] shadow-[0_20px_50px_-20px_rgba(54,12,17,0.3)] group">
        {/* Render only active slide with subtle crossfade + scale transition */}
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const isNext = idx === (activeIndex + 1) % slides.length;
          if (!isActive && !isNext) return null;
          return (
            <Link
              key={slide.slug}
              href={`/gold/${slide.slug}`}
              aria-hidden={!isActive}
              tabIndex={isActive ? 0 : -1}
              className={`absolute inset-0 block transition-all duration-700 ease-out ${
                isActive
                  ? "opacity-100 scale-100 z-10"
                  : "opacity-0 scale-[1.05] pointer-events-none z-0"
              }`}
            >
              <img
                src={resolveMediaUrl(slide.image, { width: 640 })}
                alt={`${slide.name} — ${slide.label}`}
                loading={idx === 0 ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-[3600ms] ease-out group-hover:scale-[1.03]"
              />
              {/* Soft neutral bottom scrim for crisp typography */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2E1A18]/82 via-[#2E1A18]/38 to-transparent"
              />
            </Link>
          );
        })}

        {/* Manual Previous / Next Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous gold category"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DFC084]/60 bg-[#FAF4EB]/88 text-[#4A1219] shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#4A1219] hover:text-[#FAF4EB] transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next gold category"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DFC084]/60 bg-[#FAF4EB]/88 text-[#4A1219] shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#4A1219] hover:text-[#FAF4EB] transition cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Category Name & Short Description */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 text-[#FAF4EB]">
          <p className="font-display text-xl sm:text-[22px] font-medium leading-tight drop-shadow-sm">
            {current.name}
          </p>
          <p className="mt-0.5 text-[11px] tracking-[0.06em] text-[#DFC084] line-clamp-1">
            {current.label}
          </p>
        </div>
      </div>

      {/* Compact Navigation Dots */}
      {slides.length > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5" role="tablist" aria-label="Gold category slides">
          {slides.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.slug}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show ${slide.name}`}
                onClick={() => {
                  setPaused(true);
                  setActiveIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? "w-6 bg-[#4A1219]"
                    : "w-1.5 bg-[#C89D58]/55 hover:bg-[#95692B]"
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
