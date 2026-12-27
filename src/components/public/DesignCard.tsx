import Link from "next/link";
import { resolveMediaUrl } from "@/lib/media";
import type { DesignSummaryRecord } from "@/lib/types";
import { ShareButton } from "./ShareButton";

export function DesignCard({ design }: { design: DesignSummaryRecord }) {
  const imageSrc =
    resolveMediaUrl(design.primaryThumbKey || design.primaryImageKey) ||
    (design.metal === "silver" ? "/images/showcase-silver.jpg" : "/images/showcase-gold.jpg");

  return (
    <article className="group flex flex-col bg-[#FAF4EB] border border-[#DEC9A7] hover:border-[#C89D58] transition">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#360C11]">
        <Link href={`/designs/${design.slug}`} className="block h-full w-full">
          <img
            src={imageSrc}
            alt={design.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute top-2.5 left-2.5">
          <span
            className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
              design.isFeatured
                ? "bg-[#4A1219] text-[#DFC084]"
                : design.metal === "gold"
                  ? "bg-[#C89D58] text-[#2E1A18]"
                  : "bg-[#FAF4EB] text-[#4A1219]"
            }`}
          >
            {design.isFeatured ? "Signature" : design.metal}
          </span>
        </div>

        <div className="absolute top-2.5 right-2.5 opacity-95">
          <ShareButton
            variant="icon"
            title={`${design.title} (${design.designCode}) — GVR Gold & Silver`}
            text={`Check out this ${design.metal} design from GVR Gold & Silver`}
            path={`/designs/${design.slug}`}
            label="Share design"
          />
        </div>
      </div>

      <div className="p-3.5 text-center">
        <Link href={`/designs/${design.slug}`}>
          <h3 className="font-display text-lg font-medium text-[#4A1219] group-hover:text-[#95692B] transition line-clamp-1">
            {design.title}
          </h3>
        </Link>
        <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#7A5326]">
          {design.designCode}
          {design.purity ? ` • ${design.purity}` : ""}
        </p>
      </div>
    </article>
  );
}

