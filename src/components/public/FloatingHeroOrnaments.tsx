"use client";

import { useEffect, useState } from "react";

interface OrnamentItem {
  id: string;
  src: string;
  metal: "gold" | "silver";
}

/**
 * Curated alternating Gold & Silver studio photographs on matching warm ivory backgrounds.
 * Positioned in the clean whitespace framing the left-side hero text so ornaments remain
 * clearly visible and richly detailed without ever obscuring the headline, copy, or CTAs.
 */
const HERO_ORNAMENTS: OrnamentItem[] = [
  { id: "gold-necklace", src: "/images/catalogue/gold/necklaces.jpg", metal: "gold" },
  { id: "silver-chain", src: "/images/catalogue/silver/chains.jpg", metal: "silver" },
  { id: "gold-earrings", src: "/images/catalogue/gold/earrings.jpg", metal: "gold" },
  { id: "silver-ring", src: "/images/catalogue/silver/rings.jpg", metal: "silver" },
  { id: "gold-bangles", src: "/images/catalogue/gold/bangles.jpg", metal: "gold" },
  { id: "gold-pendant", src: "/images/catalogue/gold/pendants.jpg", metal: "gold" },
  { id: "gold-haram", src: "/images/catalogue/gold/harams.jpg", metal: "gold" },
  { id: "gold-ring", src: "/images/catalogue/gold/rings.jpg", metal: "gold" },
];

const ROTATION_MS = 3600;

export function FloatingHeroOrnaments() {
  const [activeIndex, setActiveIndex] = useState(0);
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
    if (reducedMotion) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_ORNAMENTS.length);
    }, ROTATION_MS);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  // Preload only the upcoming ornament image
  useEffect(() => {
    const nextItem = HERO_ORNAMENTS[(activeIndex + 1) % HERO_ORNAMENTS.length];
    if (!nextItem) return;
    const img = new window.Image();
    img.src = nextItem.src;
  }, [activeIndex]);

  const secondaryIndex = (activeIndex + 3) % HERO_ORNAMENTS.length;
  const nextPrimaryIndex = (activeIndex + 1) % HERO_ORNAMENTS.length;
  const nextSecondaryIndex = (secondaryIndex + 1) % HERO_ORNAMENTS.length;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Subtle warm champagne glows framing the ornaments */}
      <div className="absolute -top-16 -right-12 h-56 w-56 rounded-full bg-[#E6C98E]/24 blur-3xl" />
      <div className="absolute -bottom-16 -left-16 h-52 w-52 rounded-full bg-[#DFC084]/18 blur-3xl" />

      {/* PRIMARY ORNAMENT — clearly visible in the upper-right whitespace beside the headline */}
      <div className="absolute -top-4 -right-6 sm:-top-6 sm:right-2 lg:-top-8 lg:right-4 w-36 h-36 sm:w-52 sm:h-52 lg:w-64 lg:h-64 animate-gvr-float-primary">
        {HERO_ORNAMENTS.map((item, idx) => {
          const isActive = idx === activeIndex;
          const isNext = idx === nextPrimaryIndex;
          if (!isActive && !isNext) return null;
          return (
            <img
              key={`p-${item.id}`}
              src={item.src}
              alt=""
              loading={idx === 0 ? "eager" : "lazy"}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-contain ornament-blend transition-all duration-[1100ms] ease-in-out ${
                isActive ? "opacity-80 sm:opacity-90 scale-100" : "opacity-0 scale-[0.94]"
              }`}
            />
          );
        })}
      </div>

      {/* SECONDARY ORNAMENT — refined smaller accent tucked cleanly in lower-right whitespace */}
      <div className="hidden sm:block absolute -bottom-8 right-6 lg:-bottom-10 lg:right-14 w-32 h-32 lg:w-44 lg:h-44 animate-gvr-float-secondary">
        {HERO_ORNAMENTS.map((item, idx) => {
          const isActive = idx === secondaryIndex;
          const isNext = idx === nextSecondaryIndex;
          if (!isActive && !isNext) return null;
          return (
            <img
              key={`s-${item.id}`}
              src={item.src}
              alt=""
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 h-full w-full object-contain ornament-blend transition-all duration-[1300ms] ease-in-out ${
                isActive ? "opacity-70 lg:opacity-82 scale-100" : "opacity-0 scale-[1.06]"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
