"use client";

import { useEffect, useState } from "react";

interface BackgroundJewellerySlide {
  id: string;
  src: string;
  metal: "gold" | "silver";
  alt: string;
  objectPosition: string;
  driftClass: string;
}

/**
 * Full-bleed dark-lit Gold & Silver jewellery photography layered strictly as the
 * background of the 65% left hero block. Alternates Gold and Silver every 3.6 seconds
 * with smooth crossfade, gentle scale zoom, and varied focal framing—zero white cards,
 * zero cutout boxes, and 100% authentic metallic lustre.
 */
const BACKGROUND_SLIDES: BackgroundJewellerySlide[] = [
  {
    id: "gold-temple-set",
    src: "/images/showcase-gold.jpg",
    metal: "gold",
    alt: "Handcrafted 22K gold temple necklace, bangles, and jhumkas on deep burgundy velvet",
    objectPosition: "78% 46%",
    driftClass: "scale-[1.06] translate-x-0",
  },
  {
    id: "silver-heritage-set",
    src: "/images/showcase-silver.jpg",
    metal: "silver",
    alt: "Oxidised sterling silver necklace, carved bangles, and ghungroo anklets on dark silk",
    objectPosition: "68% 48%",
    driftClass: "scale-[1.08] -translate-x-1",
  },
  {
    id: "gold-bridal-detail",
    src: "/images/hero-gold-editorial.jpg",
    metal: "gold",
    alt: "Heritage bridal gold temple necklace and matching jhumka earrings",
    objectPosition: "76% 36%",
    driftClass: "scale-[1.05] translate-y-1",
  },
  {
    id: "silver-bangles",
    src: "/images/catalogue/silver/bangles.jpg",
    metal: "silver",
    alt: "Carved oxidised sterling silver bangles",
    objectPosition: "58% 45%",
    driftClass: "scale-[1.09] translate-x-1",
  },
  {
    id: "gold-bangles-focus",
    src: "/images/showcase-gold.jpg",
    metal: "gold",
    alt: "Intricate handmade gold bangles and temple jewellery details",
    objectPosition: "92% 72%",
    driftClass: "scale-[1.18] -translate-y-1",
  },
  {
    id: "silver-anklets",
    src: "/images/catalogue/silver/anklets.jpg",
    metal: "silver",
    alt: "Traditional silver ghungroo anklets",
    objectPosition: "54% 50%",
    driftClass: "scale-[1.07] -translate-x-1",
  },
  {
    id: "gold-jhumka-focus",
    src: "/images/showcase-gold.jpg",
    metal: "gold",
    alt: "Handcrafted gold bell jhumkas and nakshi relief work",
    objectPosition: "58% 28%",
    driftClass: "scale-[1.15] translate-x-1",
  },
  {
    id: "silver-earrings",
    src: "/images/catalogue/silver/earrings.jpg",
    metal: "silver",
    alt: "Handcrafted oxidised sterling silver bell jhumka earrings",
    objectPosition: "52% 48%",
    driftClass: "scale-[1.08] translate-y-1",
  },
];

const ROTATE_MS = 3600;

export function AnimatedJewelleryBackground() {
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
      setActiveIndex((prev) => (prev + 1) % BACKGROUND_SLIDES.length);
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  // Preload only the upcoming background slide
  useEffect(() => {
    const nextSlide = BACKGROUND_SLIDES[(activeIndex + 1) % BACKGROUND_SLIDES.length];
    if (!nextSlide) return;
    const img = new window.Image();
    img.src = nextSlide.src;
  }, [activeIndex]);

  const nextIndex = (activeIndex + 1) % BACKGROUND_SLIDES.length;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none bg-[#23070B]"
    >
      {BACKGROUND_SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        const isNext = idx === nextIndex;
        if (!isActive && !isNext) return null;

        return (
          <img
            key={slide.id}
            src={slide.src}
            alt=""
            loading={idx === 0 ? "eager" : "lazy"}
            decoding="async"
            style={{ objectPosition: slide.objectPosition }}
            className={`absolute inset-0 h-full w-full object-cover will-change-transform transition-all duration-[1400ms] ease-in-out ${
              isActive
                ? `opacity-95 brightness-[0.94] contrast-[1.06] ${
                    reducedMotion ? "scale-100" : slide.driftClass
                  }`
                : "opacity-0 scale-100"
            }`}
          />
        );
      })}
    </div>
  );
}
