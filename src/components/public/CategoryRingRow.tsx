import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { resolveMediaUrl } from "@/lib/media";
import type { CategoryRecord } from "@/lib/types";

export function CategoryRingRow({
  categories,
  fallbackImage = "/images/showcase-gold.jpg",
}: {
  categories: CategoryRecord[];
  fallbackImage?: string;
}) {
  if (categories.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8">
      {categories.map((cat) => {
        const imgSrc =
          resolveMediaUrl(cat.coverThumbKey || cat.coverImageKey) ||
          (cat.metal === "silver" ? "/images/showcase-silver.jpg" : fallbackImage);
        return (
          <Link
            key={cat.id}
            href={`/${cat.metal}/${cat.slug}`}
            className="group flex flex-col items-center text-center"
          >
            <div className="relative h-32 w-32 sm:h-36 sm:w-36 rounded-full overflow-hidden gold-ring bg-[#4A1219] transition-transform duration-300 group-hover:scale-105">
              <img
                src={imgSrc}
                alt={cat.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
            </div>
            <h3 className="mt-5 font-display text-lg font-semibold uppercase tracking-[0.12em] text-[#4A1219] group-hover:text-[#95692B] transition">
              {cat.name}
            </h3>
            <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#6E5A52] group-hover:text-[#4A1219] transition">
              View Collection
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}

