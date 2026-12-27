import { ArrowRight, Images } from "lucide-react";
import Link from "next/link";
import { resolveMediaUrl } from "@/lib/media";
import type { AlbumRecord } from "@/lib/types";
import { ShareButton } from "./ShareButton";

export function AlbumCard({ album }: { album: AlbumRecord }) {
  const imageSrc =
    resolveMediaUrl(album.coverThumbKey || album.coverImageKey) ||
    (album.metal === "silver" ? "/images/showcase-silver.jpg" : "/images/showcase-gold.jpg");

  return (
    <article className="group flex flex-col bg-[#FAF4EB] border border-[#DEC9A7] hover:border-[#C89D58] transition luxury-shadow">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#360C11]">
        <Link href={`/albums/${album.slug}`} className="block h-full w-full">
          <img
            src={imageSrc}
            alt={album.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#360C11]/70 via-transparent to-transparent" />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
              album.metal === "gold"
                ? "bg-[#C89D58] text-[#2E1A18]"
                : "bg-[#FAF4EB] text-[#4A1219]"
            }`}
          >
            {album.metal}
          </span>
          {album.isFeatured && (
            <span className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] bg-[#4A1219] text-[#DFC084]">
              Featured
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3">
          <ShareButton
            variant="icon"
            title={`${album.title} — GVR Gold & Silver`}
            text={`Explore the ${album.title} album from GVR Gold & Silver`}
            path={`/albums/${album.slug}`}
            label="Share album"
          />
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-[#FAF4EB]">
          <span className="inline-flex items-center gap-1.5 bg-[#360C11]/80 px-2.5 py-1 backdrop-blur-xs">
            <Images className="h-3.5 w-3.5 text-[#DFC084]" />
            {album.designCount} {album.designCount === 1 ? "Design" : "Designs"}
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1 text-center">
        {album.categoryName && (
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#95692B] font-medium">
            {album.categoryName}
          </p>
        )}
        <Link href={`/albums/${album.slug}`}>
          <h3 className="mt-1 font-display text-xl font-medium text-[#4A1219] group-hover:text-[#95692B] transition line-clamp-1">
            {album.title}
          </h3>
        </Link>
        <div className="mt-3 pt-3 border-t border-[#DEC9A7]/70 flex items-center justify-center">
          <Link
            href={`/albums/${album.slug}`}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A1219] group-hover:text-[#95692B] transition"
          >
            Open Album
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}

