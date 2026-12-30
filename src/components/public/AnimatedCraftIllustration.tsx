"use client";

import { useEffect, useRef } from "react";

interface GlintSpec {
  id: string;
  left: string;
  top: string;
  size: number;
  color: string;
  delay: string;
  dur: string;
}

interface MoteSpec {
  id: string;
  left: string;
  top: string;
  size: number;
  dx: string;
  delay: string;
  dur: string;
}

/** Calibrated precisely to jewellery highlights in hero-handmade-illustration.jpg (1152×864, 4:3) */
const GEM_GLINTS: GlintSpec[] = [
  { id: "stylus-tip", left: "51.5%", top: "44.5%", size: 22, color: "#FFF2C7", delay: "0.4s", dur: "4.6s" },
  { id: "haram-pendant", left: "56.5%", top: "67%", size: 18, color: "#FFE6A3", delay: "1.9s", dur: "5.4s" },
  { id: "jhumka-left", left: "16.5%", top: "24%", size: 13, color: "#FFE9B0", delay: "3.1s", dur: "6.0s" },
  { id: "silver-bangle", left: "22%", top: "79%", size: 15, color: "#F2F5F9", delay: "2.4s", dur: "5.8s" },
  { id: "silver-anklet", left: "80%", top: "76.5%", size: 14, color: "#EEF2F7", delay: "4.0s", dur: "6.2s" },
];

/** Subtle drifting goldsmith workshop dust motes */
const GOLD_MOTES: MoteSpec[] = [
  { id: "m1", left: "28%", top: "66%", size: 3, dx: "-10px", delay: "0s", dur: "6.5s" },
  { id: "m2", left: "44%", top: "58%", size: 2.5, dx: "12px", delay: "1.4s", dur: "7.8s" },
  { id: "m3", left: "61%", top: "52%", size: 3.5, dx: "-6px", delay: "2.6s", dur: "7.1s" },
  { id: "m4", left: "71%", top: "64%", size: 2.5, dx: "10px", delay: "0.8s", dur: "8.2s" },
  { id: "m5", left: "36%", top: "38%", size: 2.5, dx: "8px", delay: "3.5s", dur: "6.9s" },
  { id: "m6", left: "56%", top: "34%", size: 3, dx: "-12px", delay: "4.2s", dur: "7.6s" },
];

function SparkleStar({ color, size }: { color: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_0_6px_rgba(255,233,173,0.75)]"
    >
      <path
        d="M12 0.5C12.5 7.5 16.5 11.5 23.5 12C16.5 12.5 12.5 16.5 12 23.5C11.5 16.5 7.5 12.5 0.5 12C7.5 11.5 11.5 7.5 12 0.5Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Full-bleed living editorial illustration for "The Art of Handmade" hero banner.
 * Uses the exact sampled wine-burgundy edge colour (#3B1218) with directional
 * fade overlays—no rectangular sticker edges, no radial cutout seam—and keeps
 * exact 4:3 proportions so gem glints stay locked onto the jewellery at all sizes.
 */
export function AnimatedCraftIllustration() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const artLayerRef = useRef<HTMLDivElement | null>(null);
  const fxLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;

      if (artLayerRef.current) {
        artLayerRef.current.style.transform = `translate3d(${cx * 4}px, ${cy * 3}px, 0)`;
      }
      if (fxLayerRef.current) {
        fxLayerRef.current.style.transform = `translate3d(${cx * 9}px, ${cy * 6}px, 0)`;
      }

      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      tx = (e.clientX - rect.left) / rect.width - 0.5;
      ty = (e.clientY - rect.top) / rect.height - 0.5;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative w-full aspect-[4/3] lg:w-auto lg:h-full lg:ml-auto overflow-hidden select-none bg-[#3B1218]"
    >
      {/* Full-bleed Illustration + Gentle Breathing Motion */}
      <div
        ref={artLayerRef}
        className="relative h-full w-full will-change-transform"
      >
        <img
          src="/images/hero-handmade-illustration.jpg"
          alt="Hand-illustrated South Indian artisan setting a ruby and pearl gold haram on velvet, flanked by antique gold jhumkas, sterling silver bangles, and ghungroo anklets"
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover animate-gvr-craft-breathe"
        />

        {/* Warm Diagonal Candlelight / Gold-Leaf Sheen Sweep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[32%] bg-gradient-to-r from-transparent via-[#FFE9B0]/24 to-transparent mix-blend-screen animate-gvr-craft-sheen"
        />
      </div>

      {/* Seamless Directional Edge Blends matching exact illustration edge hex (#3B1218) */}
      <div
        aria-hidden="true"
        className="pointer-events-none lg:hidden absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-t from-[#3A1117] via-[#3A1117]/65 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-[30%] bg-gradient-to-r from-[#3A1117] via-[#3A1117]/65 to-transparent"
      />

      {/* Calibrated Glints + Drifting Gold Dust Motes */}
      <div
        ref={fxLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        {GEM_GLINTS.map((g) => (
          <span
            key={g.id}
            style={
              {
                left: g.left,
                top: g.top,
                "--glint-delay": g.delay,
                "--glint-dur": g.dur,
              } as React.CSSProperties
            }
            className="absolute animate-gvr-gem-glint"
          >
            <SparkleStar color={g.color} size={g.size} />
          </span>
        ))}

        {GOLD_MOTES.map((m) => (
          <span
            key={m.id}
            style={
              {
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                "--mote-dx": m.dx,
                "--mote-delay": m.delay,
                "--mote-dur": m.dur,
              } as React.CSSProperties
            }
            className="absolute rounded-full bg-[#F3D68A] shadow-[0_0_8px_rgba(243,214,138,0.85)] animate-gvr-gold-mote"
          />
        ))}
      </div>
    </div>
  );
}
