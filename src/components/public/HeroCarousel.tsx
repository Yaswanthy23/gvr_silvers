"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { resolveMediaUrl } from "@/lib/media";
import type { HeroSlide } from "@/lib/types";

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) return null;
  const current = slides[activeIndex] ?? slides[0];
  const imgSrc = resolveMediaUrl(current.imageKeyOrUrl);

  return (
    <section className="relative w-full bg-[#4A1219] overflow-hidden border-b border-[#C89D58]/40">
      {/* Ornate left royal maroon border motif matching the reference template */}
      <div className="relative mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px] lg:min-h-[560px]">
          {/* Left Warm Champagne-Ivory Arched Editorial Panel */}
          <div className="lg:col-span-6 relative z-10 flex items-center bg-[#F4EADC] hero-arch-frame lg:ml-10 my-0 lg:my-6 px-6 sm:px-12 lg:px-14 py-14 border-l-4 lg:border-l border-t-0 lg:border-t lg:border-r lg:border-b border-[#C89D58]/60 shadow-xl">
            <div className="max-w-lg">
              {current.eyebrow && (
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#7A5326] mb-4 flex items-center gap-3">
                  <span className="inline-block h-px w-8 bg-[#C89D58]" />
                  {current.eyebrow}
                </p>
              )}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-medium leading-[1.06] text-[#4A1219]">
                {current.title}
                {current.highlight && (
                  <span className="block text-[#95692B] mt-1 font-normal italic">
                    {current.highlight}
                  </span>
                )}
              </h1>
              <p className="mt-5 text-xs sm:text-sm tracking-[0.12em] uppercase text-[#6E5A52] leading-relaxed">
                {current.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={current.ctaHref}
                  className="inline-flex items-center justify-center bg-[#4A1219] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF4EB] hover:bg-[#360C11] transition shadow-md"
                >
                  {current.ctaLabel}
                </Link>
                <Link
                  href={current.metal === "silver" ? "/gold" : "/silver"}
                  className="inline-flex items-center justify-center border border-[#C89D58] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#4A1219] hover:bg-[#EBDCC6] transition"
                >
                  {current.metal === "silver" ? "View Gold" : "View Silver"}
                </Link>
              </div>

              {/* Dots */}
              {slides.length > 1 && (
                <div className="mt-10 flex items-center gap-3">
                  {slides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show slide ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex
                          ? "w-8 bg-[#4A1219]"
                          : "w-2.5 bg-[#C89D58]/60 hover:bg-[#4A1219]/60"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Editorial Photography */}
          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-full">
            <img
              src={imgSrc}
              alt={`${current.title} ${current.highlight}`}
              className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#360C11]/40 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#F4EADC]/25 lg:via-transparent lg:to-[#360C11]/25" />

            {slides.length > 1 && (
              <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                  }
                  aria-label="Previous slide"
                  className="h-9 w-9 rounded-full bg-[#4A1219]/85 border border-[#C89D58]/70 text-[#FAF4EB] flex items-center justify-center hover:bg-[#360C11] transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                  aria-label="Next slide"
                  className="h-9 w-9 rounded-full bg-[#4A1219]/85 border border-[#C89D58]/70 text-[#FAF4EB] flex items-center justify-center hover:bg-[#360C11] transition cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

