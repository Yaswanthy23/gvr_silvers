import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { resolveMediaUrl } from "@/lib/media";
import type { CategoryRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

function getShortLabel(name: string, metal: "gold" | "silver"): string {
  const prefix = metal === "gold" ? /^gold\s+/i : /^silver\s+/i;
  return name.replace(prefix, "").trim() || name;
}

export function CategoryRingRow({
  categories,
  fallbackImage = "/images/showcase-gold.jpg",
}: {
  categories: CategoryRecord[];
  fallbackImage?: string;
}) {
  if (categories.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-5">
      {categories.map((cat) => {
        const isGold = cat.metal === "gold";
        const imgSrc =
          resolveMediaUrl(cat.coverThumbKey || cat.coverImageKey) ||
          (isGold ? fallbackImage : "/images/showcase-silver.jpg");
        const shortLabel = getShortLabel(cat.name, cat.metal);

        return (
          <Link
            key={cat.id}
            href={`/${cat.metal}/${cat.slug}`}
            className={cn(
              "group flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2",
              isGold
                ? "border-[#DEC9A7]/85 bg-[#FAF4EB] shadow-[0_6px_18px_-14px_rgba(74,18,25,0.28)] hover:border-[#C89D58] hover:shadow-[0_14px_28px_-16px_rgba(149,105,43,0.38)] focus-visible:ring-[#C89D58]/60"
                : "border-[#CDD4DE]/95 bg-[#F8F9FB] shadow-[0_6px_18px_-14px_rgba(31,39,51,0.22)] hover:border-[#8D97A6] hover:shadow-[0_14px_28px_-16px_rgba(31,39,51,0.28)] focus-visible:ring-[#7C8694]/60"
            )}
          >
            <div
              className={cn(
                "relative aspect-square w-full overflow-hidden",
                isGold ? "bg-[#F7F1E6]" : "bg-[#EFF2F6]"
              )}
            >
              <img
                src={imgSrc}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-106"
              />
            </div>

            <div
              className={cn(
                "flex items-center justify-between gap-2 border-t px-3.5 py-3",
                isGold
                  ? "border-[#E9DAC1] bg-[#FAF4EB]"
                  : "border-[#E1E5EC] bg-[#F8F9FB]"
              )}
            >
              <h3
                className={cn(
                  "truncate font-display text-[17px] sm:text-[18px] font-semibold tracking-[0.03em] transition-colors",
                  isGold
                    ? "text-[#4A1219] group-hover:text-[#95692B]"
                    : "text-[#232A36] group-hover:text-[#525D6E]"
                )}
              >
                {shortLabel}
              </h3>
              <ArrowRight
                aria-hidden="true"
                className={cn(
                  "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5",
                  isGold ? "text-[#B2843E]" : "text-[#7A8494]"
                )}
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
