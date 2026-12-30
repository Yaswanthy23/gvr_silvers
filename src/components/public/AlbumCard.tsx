import { ArrowRight, Images } from "lucide-react";
import Link from "next/link";
import { resolveMediaUrl } from "@/lib/media";
import type { AlbumRecord } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ShareButton } from "./ShareButton";

export function AlbumCard({ album }: { album: AlbumRecord }) {
  const isGold = album.metal === "gold";
  const imageSrc =
    resolveMediaUrl(album.coverThumbKey || album.coverImageKey) ||
    (isGold ? "/images/showcase-gold.jpg" : "/images/showcase-silver.jpg");

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-0.5",
        isGold
          ? "border-[#DEC9A7]/85 bg-[#FAF4EB] shadow-[0_8px_22px_-16px_rgba(74,18,25,0.3)] hover:border-[#C89D58] hover:shadow-[0_16px_32px_-18px_rgba(149,105,43,0.4)]"
          : "border-[#CDD4DE]/95 bg-[#F8F9FB] shadow-[0_8px_22px_-16px_rgba(31,39,51,0.22)] hover:border-[#8D97A6] hover:shadow-[0_16px_32px_-18px_rgba(31,39,51,0.3)]"
      )}
    >
      <div
        className={cn(
          "relative aspect-[4/5] overflow-hidden",
          isGold ? "bg-[#F4EADC]" : "bg-[#ECEFF4]"
        )}
      >
        <Link href={`/albums/${album.slug}`} className="block h-full w-full">
          <img
            src={imageSrc}
            alt={album.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E080B]/55 via-transparent to-transparent" />
        </Link>

        {/* Subtle Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] shadow-xs",
              isGold
                ? "bg-[#D3AB63] text-[#241306]"
                : "bg-[#E6EAF0] text-[#1A2029]"
            )}
          >
            {album.metal}
          </span>
          {album.isFeatured && (
            <span className="rounded-full bg-[#3B0E14]/90 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#DFC084] backdrop-blur-xs">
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

        <div className="absolute bottom-3 left-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E080B]/70 px-2.5 py-1 text-[10.5px] font-medium text-[#FAF4EB] backdrop-blur-xs">
            <Images className="h-3 w-3 text-[#DFC084]" />
            {album.designCount} {album.designCount === 1 ? "Design" : "Designs"}
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        {album.categoryName && (
          <p
            className={cn(
              "text-[10px] font-semibold uppercase tracking-[0.18em]",
              isGold ? "text-[#95692B]" : "text-[#586272]"
            )}
          >
            {album.categoryName}
          </p>
        )}
        <Link href={`/albums/${album.slug}`} className="mt-1">
          <h3
            className={cn(
              "font-display text-[19px] font-semibold leading-snug line-clamp-1 transition-colors",
              isGold
                ? "text-[#4A1219] group-hover:text-[#95692B]"
                : "text-[#1E242E] group-hover:text-[#4F5969]"
            )}
          >
            {album.title}
          </h3>
        </Link>
        <div
          className={cn(
            "mt-auto pt-3 flex items-center justify-between border-t",
            isGold ? "border-[#E9DAC1]" : "border-[#E1E5EC]"
          )}
        >
          <Link
            href={`/albums/${album.slug}`}
            className={cn(
              "inline-flex w-full items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em] transition-colors",
              isGold
                ? "text-[#4A1219] group-hover:text-[#95692B]"
                : "text-[#232A36] group-hover:text-[#525D6E]"
            )}
          >
            <span>Open Album</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
