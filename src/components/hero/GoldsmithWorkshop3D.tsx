"use client";

import {
  ArrowLeft,
  Box,
  Crown,
  Eye,
  EyeOff,
  Feather,
  Gem,
  RotateCcw,
  Sparkles,
  User,
  Wrench,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Necklace3DInspector } from "./Necklace3DInspector";
import {
  ARTISAN_HERO_IMAGE,
  PHOTO_HOTSPOTS,
  type WorkshopHotspot,
  type WorkshopHotspotId,
} from "./workshop/workshopData";

function HotspotIcon({
  icon,
  className,
}: {
  icon: WorkshopHotspot["icon"];
  className?: string;
}) {
  switch (icon) {
    case "user":
      return <User className={className} />;
    case "feather":
      return <Feather className={className} />;
    case "wrench":
      return <Wrench className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "gem":
      return <Gem className={className} />;
    case "crown":
      return <Crown className={className} />;
  }
}

/**
 * Photorealistic Andhra Pradesh goldsmith heritage hero stage:
 * - Authentic photographic craftsmanship visual (zero cartoon/low-poly human meshes).
 * - SVS Construction–inspired interactive hotspots with thin champagne-gold SVG connectors
 *   that smoothly zoom & pan into real details (hands, chisel, hammer, loupe, pendant, necklace).
 * - Live overlaid interactive 3D PBR necklace inspector (Three.js + React Three Fiber + Drei)
 *   for 360° orbit inspection of the handcrafted temple haram & ruby centerpiece pendant.
 */
export default function GoldsmithWorkshop3D() {
  const [selectedId, setSelectedId] = useState<WorkshopHotspotId | null>(null);
  const [hoveredId, setHoveredId] = useState<WorkshopHotspotId | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectorFocus, setInspectorFocus] = useState<"full" | "pendant" | "beads">("full");

  const selectedSpot = useMemo(
    () => PHOTO_HOTSPOTS.find((s) => s.id === selectedId) ?? null,
    [selectedId]
  );

  const resetView = useCallback(() => {
    setSelectedId(null);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (inspectorOpen) setInspectorOpen(false);
        else if (selectedId) setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectorOpen, selectedId]);

  // Compute smooth photographic zoom/pan transform centering the selected hotspot
  const imageTransformStyle = useMemo(() => {
    if (selectedSpot) {
      const tx = (50 - selectedSpot.xPct) * 0.56;
      const ty = (50 - selectedSpot.yPct) * 0.56;
      return {
        transform: `scale(${selectedSpot.zoomScale}) translate(${tx}%, ${ty}%)`,
        transition: "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)",
      };
    }
    return {
      transform: `scale(1.04) translate(${parallax.x * -1.4}%, ${parallax.y * -1.2}%)`,
      transition: "transform 300ms ease-out",
    };
  }, [selectedSpot, parallax]);

  const leftSpots = PHOTO_HOTSPOTS.filter((s) => s.side === "left");
  const rightSpots = PHOTO_HOTSPOTS.filter((s) => s.side === "right");

  const getLeftPillTop = (idx: number) => [30, 52, 74][idx] ?? 50;
  const getRightPillTop = (idx: number) => [22, 50, 74][idx] ?? 50;

  return (
    <div className="relative w-full space-y-3">
      {/* Luxury Offset Champagne-Gold Frame */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -inset-2.5 rounded-2xl border border-[#C89D58]/45 translate-x-2 translate-y-2 pointer-events-none"
        />

        <div
          onPointerMove={(e) => {
            if (selectedSpot || inspectorOpen) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            setParallax({ x: nx, y: ny });
          }}
          onPointerLeave={() => setParallax({ x: 0, y: 0 })}
          className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#C89D58]/75 bg-[#2E1A18] shadow-[0_28px_70px_-20px_rgba(54,12,17,0.48)]"
        >
          {/* Photorealistic Authentic Andhra Pradesh Goldsmith Photograph */}
          <img
            src={ARTISAN_HERO_IMAGE}
            alt="Traditional South Indian master goldsmith crafting a handmade 22K gold temple necklace in an Andhra Pradesh workshop"
            onClick={() => {
              if (selectedSpot) resetView();
            }}
            style={imageTransformStyle}
            className="absolute inset-0 h-full w-full object-cover object-center will-change-transform cursor-pointer"
          />

          {/* Subtle Cinematic Warm Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#240B0E]/68 via-transparent to-[#240B0E]/20"
          />

          {/* SVG Champagne-Gold Connector Lines (visible in full view on desktop) */}
          {showLabels && !selectedSpot && !inspectorOpen && (
            <svg
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {leftSpots.map((spot, idx) => {
                const pillY = getLeftPillTop(idx);
                const active = hoveredId === spot.id;
                return (
                  <g key={spot.id}>
                    <polyline
                      points={`23,${pillY} 32,${pillY} ${spot.xPct},${spot.yPct}`}
                      fill="none"
                      stroke={active ? "#FFF4D2" : "#DFC084"}
                      strokeWidth={active ? "0.42" : "0.26"}
                      strokeOpacity={active ? "0.95" : "0.78"}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                );
              })}
              {rightSpots.map((spot, idx) => {
                const pillY = getRightPillTop(idx);
                const active = hoveredId === spot.id;
                return (
                  <g key={spot.id}>
                    <polyline
                      points={`77,${pillY} 68,${pillY} ${spot.xPct},${spot.yPct}`}
                      fill="none"
                      stroke={active ? "#FFF4D2" : "#DFC084"}
                      strokeWidth={active ? "0.42" : "0.26"}
                      strokeOpacity={active ? "0.95" : "0.78"}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                );
              })}
            </svg>
          )}

          {/* Direct Interactive Pulsing Marker Dots on Real Photo Subjects */}
          {showLabels && !selectedSpot && !inspectorOpen && (
            <div className="absolute inset-0 pointer-events-none">
              {PHOTO_HOTSPOTS.map((spot) => {
                const active = hoveredId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    aria-label={`Inspect ${spot.label}`}
                    onClick={() => setSelectedId(spot.id)}
                    onMouseEnter={() => setHoveredId(spot.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                    className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center cursor-pointer group"
                  >
                    <span
                      className={`absolute h-6 w-6 rounded-full border border-[#DFC084] transition-transform ${
                        active
                          ? "bg-[#C89D58]/50 scale-125"
                          : "bg-[#C89D58]/25 animate-ping"
                      }`}
                    />
                    <span className="relative h-2.5 w-2.5 rounded-full bg-[#FAF4EB] ring-2 ring-[#4A1219] shadow-md" />
                  </button>
                );
              })}
            </div>
          )}

          {/* SVS Construction–Style Floating Pill Labels (Desktop Full View) */}
          {showLabels && !selectedSpot && !inspectorOpen && (
            <>
              <div className="hidden sm:block pointer-events-none absolute inset-y-0 left-3 w-[152px]">
                {leftSpots.map((spot, idx) => {
                  const active = hoveredId === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setSelectedId(spot.id)}
                      onMouseEnter={() => setHoveredId(spot.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      style={{ top: `${getLeftPillTop(idx)}%` }}
                      className={`pointer-events-auto absolute left-0 -translate-y-1/2 flex w-full items-center gap-2 rounded-md border px-2.5 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.1em] shadow-lg backdrop-blur-md transition cursor-pointer ${
                        active
                          ? "border-[#DFC084] bg-[#4A1219] text-[#FAF4EB] scale-[1.04]"
                          : "border-[#DFC084]/60 bg-[#FAF4EB]/92 text-[#2E1A18] hover:border-[#C89D58]"
                      }`}
                    >
                      <HotspotIcon
                        icon={spot.icon}
                        className={`h-3.5 w-3.5 shrink-0 ${
                          active ? "text-[#DFC084]" : "text-[#95692B]"
                        }`}
                      />
                      <span className="truncate">{spot.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="hidden sm:block pointer-events-none absolute inset-y-0 right-3 w-[152px]">
                {rightSpots.map((spot, idx) => {
                  const active = hoveredId === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setSelectedId(spot.id)}
                      onMouseEnter={() => setHoveredId(spot.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      style={{ top: `${getRightPillTop(idx)}%` }}
                      className={`pointer-events-auto absolute right-0 -translate-y-1/2 flex w-full items-center gap-2 rounded-md border px-2.5 py-2 text-left text-[10px] font-semibold uppercase tracking-[0.1em] shadow-lg backdrop-blur-md transition cursor-pointer ${
                        active
                          ? "border-[#DFC084] bg-[#4A1219] text-[#FAF4EB] scale-[1.04]"
                          : "border-[#DFC084]/60 bg-[#FAF4EB]/92 text-[#2E1A18] hover:border-[#C89D58]"
                      }`}
                    >
                      <HotspotIcon
                        icon={spot.icon}
                        className={`h-3.5 w-3.5 shrink-0 ${
                          active ? "text-[#DFC084]" : "text-[#95692B]"
                        }`}
                      />
                      <span className="truncate">{spot.label}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Top Bar Controls */}
          {!inspectorOpen && (
            <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#DFC084]/50 bg-[#1A0508]/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FAF4EB] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DFC084]" />
                <span>Andhra Pradesh Heritage Craftsmanship</span>
              </span>

              <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-[#DFC084]/45 bg-[#1A0508]/65 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => {
                    setInspectorFocus("full");
                    setInspectorOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C89D58] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#2E1A18] hover:bg-[#DFC084] transition cursor-pointer"
                >
                  <Box className="h-3 w-3" />
                  <span>Inspect 3D Necklace</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  aria-label={showLabels ? "Hide labels" : "Show labels"}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#FAF4EB] hover:bg-[#4A1219] transition cursor-pointer"
                >
                  {showLabels ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
                {selectedSpot && (
                  <button
                    type="button"
                    onClick={resetView}
                    aria-label="Reset photo zoom"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#DFC084] hover:bg-[#4A1219] transition cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Selected Hotspot Explanation Card */}
          {selectedSpot && !inspectorOpen && (
            <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:left-auto sm:right-4 sm:bottom-4 sm:w-[340px] rounded-xl border border-[#C89D58]/80 bg-[#FAF4EB]/96 p-4 shadow-2xl backdrop-blur-md">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4A1219] text-[#DFC084]">
                    <HotspotIcon icon={selectedSpot.icon} className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold leading-tight text-[#4A1219]">
                      {selectedSpot.title}
                    </h3>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#95692B]">
                      {selectedSpot.subtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetView}
                  aria-label="Close detail card"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#6E5A52] hover:bg-[#EBDCC6] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-[#4E3632]">
                {selectedSpot.description}
              </p>

              <ul className="mt-2.5 space-y-1 text-[11px] text-[#6E5A52]">
                {selectedSpot.detailPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#C89D58]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3.5 flex gap-2">
                {selectedSpot.supports3DInspect && (
                  <button
                    type="button"
                    onClick={() => {
                      setInspectorFocus(
                        selectedSpot.id === "pendant" ? "pendant" : "full"
                      );
                      setInspectorOpen(true);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#C89D58] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2E1A18] hover:bg-[#DFC084] transition cursor-pointer"
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>Open 3D View</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetView}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#4A1219] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF4EB] hover:bg-[#360C11] transition cursor-pointer"
                >
                  <ArrowLeft className="h-3 w-3" />
                  <span>Full Workshop</span>
                </button>
              </div>
            </div>
          )}

          {/* Overlaid Live Interactive 3D Necklace Inspector (Three.js + R3F + Drei) */}
          {inspectorOpen && (
            <Necklace3DInspector
              initialFocus={inspectorFocus}
              onClose={() => setInspectorOpen(false)}
            />
          )}
        </div>
      </div>

      {/* Mobile Compact Hotspot Chip Strip */}
      <div className="flex sm:hidden gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setInspectorFocus("full");
            setInspectorOpen(true);
          }}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#C89D58] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#2E1A18]"
        >
          <Box className="h-3 w-3" />
          <span>3D Necklace</span>
        </button>
        {PHOTO_HOTSPOTS.map((spot) => (
          <button
            key={spot.id}
            type="button"
            onClick={() => setSelectedId(spot.id)}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition cursor-pointer ${
              selectedId === spot.id
                ? "border-[#4A1219] bg-[#4A1219] text-[#FAF4EB]"
                : "border-[#DEC9A7] bg-[#FAF4EB] text-[#4A1219]"
            }`}
          >
            <HotspotIcon icon={spot.icon} className="h-3 w-3" />
            <span>{spot.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
