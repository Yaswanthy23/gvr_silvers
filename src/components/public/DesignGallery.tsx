"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useState } from "react";
import { resolveMediaUrl } from "@/lib/media";
import type { DesignImageRecord } from "@/lib/types";
import { ShareButton } from "./ShareButton";

export function DesignGallery({
  title,
  designCode,
  slug,
  images,
  fallbackKey,
}: {
  title: string;
  designCode: string;
  slug: string;
  images: DesignImageRecord[];
  fallbackKey: string;
}) {
  const galleryItems =
    images.length > 0
      ? images.map((img) => ({
          id: img.id,
          url: resolveMediaUrl(img.originalKey),
          thumbUrl: resolveMediaUrl(img.thumbKey || img.originalKey),
          alt: img.altText || title,
        }))
      : [
          {
            id: "primary",
            url: resolveMediaUrl(fallbackKey),
            thumbUrl: resolveMediaUrl(fallbackKey),
            alt: title,
          },
        ];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const current = galleryItems[selectedIndex] ?? galleryItems[0];

  return (
    <div className="space-y-4">
      {/* Main Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#360C11] border border-[#C89D58]/50 luxury-shadow">
        <img
          src={current.url}
          alt={current.alt}
          onClick={() => setLightboxOpen(true)}
          className="h-full w-full object-cover cursor-zoom-in"
        />

        <div className="absolute top-4 right-4 flex items-center gap-2">
          <ShareButton
            variant="icon"
            title={`${title} (${designCode})`}
            text={`View ${title} from GVR Gold & Silver`}
            path={`/designs/${slug}?img=${selectedIndex + 1}`}
            label="Share this image"
          />
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open full-screen image"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DEC9A7] bg-[#FAF4EB]/95 text-[#4A1219] hover:bg-[#4A1219] hover:text-[#FAF4EB] transition cursor-pointer"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        {galleryItems.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setSelectedIndex(
                  (prev) => (prev - 1 + galleryItems.length) % galleryItems.length
                )
              }
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-[#4A1219]/85 border border-[#C89D58]/60 text-[#FAF4EB] flex items-center justify-center hover:bg-[#360C11] cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setSelectedIndex((prev) => (prev + 1) % galleryItems.length)
              }
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-[#4A1219]/85 border border-[#C89D58]/60 text-[#FAF4EB] flex items-center justify-center hover:bg-[#360C11] cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails Strip */}
      {galleryItems.length > 1 && (
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
          {galleryItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`aspect-square overflow-hidden border-2 transition cursor-pointer ${
                idx === selectedIndex
                  ? "border-[#4A1219] ring-1 ring-[#C89D58]"
                  : "border-[#DEC9A7] opacity-75 hover:opacity-100"
              }`}
            >
              <img
                src={item.thumbUrl}
                alt={item.alt}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1A0608]/95 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 h-11 w-11 rounded-full bg-[#4A1219] border border-[#C89D58] text-[#FAF4EB] flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={current.url}
            alt={current.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] object-contain border border-[#C89D58]/40"
          />
        </div>
      )}
    </div>
  );
}

