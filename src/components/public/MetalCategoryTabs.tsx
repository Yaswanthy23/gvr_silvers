"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { resolveMediaUrl } from "@/lib/media";
import type { CategoryRecord, MetalType } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MetalCategoryTabsProps {
  initialGoldCategories: CategoryRecord[];
  initialSilverCategories?: CategoryRecord[];
}

const MAX_HOME_CATEGORIES = 4;

function getShortCategoryLabel(name: string, metal: MetalType): string {
  const prefix = metal === "gold" ? /^gold\s+/i : /^silver\s+/i;
  const cleaned = name.replace(prefix, "").trim();
  return cleaned || name;
}

export function MetalCategoryTabs({
  initialGoldCategories,
  initialSilverCategories,
}: MetalCategoryTabsProps) {
  const [activeMetal, setActiveMetal] = useState<MetalType>("gold");
  const [categoriesByMetal, setCategoriesByMetal] = useState<{
    gold: CategoryRecord[];
    silver: CategoryRecord[] | null;
  }>({
    gold: initialGoldCategories,
    silver:
      initialSilverCategories && initialSilverCategories.length > 0
        ? initialSilverCategories
        : null,
  });
  const [loadingMetal, setLoadingMetal] = useState<MetalType | null>(null);
  const [errorMetal, setErrorMetal] = useState<MetalType | null>(null);

  const fetchedRef = useRef<{ gold: boolean; silver: boolean }>({
    gold: true,
    silver: false,
  });

  const fetchMetalCategories = useCallback(async (metal: MetalType) => {
    setErrorMetal(null);
    setLoadingMetal((prev) => (prev === metal ? prev : metal));

    try {
      const res = await fetch(
        `/api/public/catalogue?metal=${encodeURIComponent(metal)}&type=categories`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error(`Failed with ${res.status}`);
      const data = (await res.json()) as { categories?: CategoryRecord[] };
      if (Array.isArray(data.categories)) {
        setCategoriesByMetal((prev) => ({
          ...prev,
          [metal]: data.categories!,
        }));
      }
      fetchedRef.current[metal] = true;
    } catch {
      setCategoriesByMetal((prev) => {
        if (!prev[metal] || prev[metal]!.length === 0) {
          setErrorMetal(metal);
        }
        return prev;
      });
    } finally {
      setLoadingMetal((prev) => (prev === metal ? null : prev));
    }
  }, []);

  const handleSelectMetal = useCallback(
    (metal: MetalType) => {
      setActiveMetal(metal);
      if (!fetchedRef.current[metal]) {
        void fetchMetalCategories(metal);
      }
    },
    [fetchMetalCategories]
  );

  useEffect(() => {
    if (initialGoldCategories.length === 0 && !fetchedRef.current.gold) {
      void fetchMetalCategories("gold");
    }
  }, [initialGoldCategories.length, fetchMetalCategories]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      handleSelectMetal(activeMetal === "gold" ? "silver" : "gold");
    }
  };

  const activeCategories = useMemo(() => {
    const list =
      activeMetal === "gold"
        ? categoriesByMetal.gold
        : categoriesByMetal.silver ?? [];
    // Prioritize featured categories (all backed by real studio photography), capped at 4
    const featured = list.filter((c) => c.isFeatured);
    const ordered = featured.length >= MAX_HOME_CATEGORIES ? featured : list;
    return ordered.slice(0, MAX_HOME_CATEGORIES);
  }, [activeMetal, categoriesByMetal]);

  const isInitialSilverLoading =
    activeMetal === "silver" &&
    loadingMetal === "silver" &&
    activeCategories.length === 0;
  const isGold = activeMetal === "gold";

  return (
    <section
      aria-label="Browse Gold and Silver Categories"
      className="mx-auto max-w-7xl px-4 sm:px-6 pt-7 pb-14 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-20"
    >
      {/* Single Unified Gold / Silver Toggle Button */}
      <div className="flex flex-col items-center">
        <div
          role="tablist"
          aria-label="Jewellery metal"
          onKeyDown={handleTabKeyDown}
          className={cn(
            "relative inline-grid grid-cols-2 w-full max-w-[300px] sm:max-w-[340px] rounded-xl border p-1 overflow-hidden transition-colors duration-300 shadow-[0_8px_22px_-16px_rgba(40,18,12,0.45)]",
            isGold
              ? "border-[#C89D58]/55 bg-[#EFE4D2]"
              : "border-[#99A4B4]/65 bg-[#E6EBF1]"
          )}
        >
          {/* Sliding background fill */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg shadow-sm transition-all duration-300 ease-out",
              isGold
                ? "translate-x-0 bg-gradient-to-b from-[#E1BF7A] to-[#BC8E3E]"
                : "translate-x-full bg-gradient-to-b from-[#F2F4F7] to-[#BCC4D0]"
            )}
          />

          <button
            type="button"
            role="tab"
            id="tab-gold"
            aria-selected={isGold}
            aria-controls="panel-metal-categories"
            onClick={() => handleSelectMetal("gold")}
            className={cn(
              "relative z-10 inline-flex h-10 sm:h-11 items-center justify-center rounded-lg font-sans text-[12.5px] sm:text-[13.5px] font-bold uppercase tracking-[0.16em] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#95692B]/60",
              isGold
                ? "text-[#241306]"
                : "text-[#4D5665] hover:text-[#1A2029]"
            )}
          >
            Gold
          </button>

          <button
            type="button"
            role="tab"
            id="tab-silver"
            aria-selected={!isGold}
            aria-controls="panel-metal-categories"
            onClick={() => handleSelectMetal("silver")}
            className={cn(
              "relative z-10 inline-flex h-10 sm:h-11 items-center justify-center rounded-lg font-sans text-[12.5px] sm:text-[13.5px] font-bold uppercase tracking-[0.16em] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#667080]/60",
              !isGold
                ? "text-[#1A2029]"
                : "text-[#634E40] hover:text-[#241306]"
            )}
          >
            Silver
          </button>
        </div>

        <p
          className={cn(
            "mt-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-300",
            isGold ? "text-[#7D561B]" : "text-[#465061]"
          )}
        >
          {isGold ? "22K Hallmarked Gold" : "92.5 Sterling & Pure Silver"}
        </p>
      </div>

      {/* Focused 4-Category Showcase Grid (2×2 on mobile, 4-across on desktop) */}
      <div
        id="panel-metal-categories"
        role="tabpanel"
        aria-labelledby={isGold ? "tab-gold" : "tab-silver"}
        className="mt-7 sm:mt-9"
      >
        {isInitialSilverLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
            {Array.from({ length: MAX_HOME_CATEGORIES }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-[#DCE1E8] bg-[#F2F4F7] animate-pulse"
              >
                <div className="aspect-square w-full bg-[#E5E9EF]" />
                <div className="p-3.5">
                  <div className="h-4 w-20 rounded bg-[#DCE1E8]" />
                </div>
              </div>
            ))}
          </div>
        ) : errorMetal === activeMetal && activeCategories.length === 0 ? (
          <div className="rounded-2xl border border-[#DEC9A7] bg-[#F4EADC] px-6 py-10 text-center">
            <p className="text-sm text-[#4A1219]">
              Unable to load {activeMetal} categories right now.
            </p>
            <button
              type="button"
              onClick={() => void fetchMetalCategories(activeMetal)}
              className="mt-4 rounded-xl bg-[#4A1219] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAF4EB] cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div
            key={activeMetal}
            style={{ animationDuration: "360ms" }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5 animate-gvr-fade-in-up"
          >
            {activeCategories.map((cat) => {
              const imgSrc =
                resolveMediaUrl(cat.coverThumbKey || cat.coverImageKey) ||
                (isGold ? "/images/showcase-gold.jpg" : "/images/showcase-silver.jpg");
              const shortLabel = getShortCategoryLabel(cat.name, activeMetal);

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
        )}

        {/* View All Link */}
        <div className="mt-8 sm:mt-10 text-center">
          <Link
            href={isGold ? "/gold" : "/silver"}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-7 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] transition-all",
              isGold
                ? "border border-[#B8893A] bg-[#F4EADC] text-[#4A1219] hover:bg-[#4A1219] hover:text-[#FAF4EB] hover:border-[#4A1219]"
                : "border border-[#8590A0] bg-[#F2F4F7] text-[#1A2029] hover:bg-[#1A2029] hover:text-[#F2F4F7] hover:border-[#1A2029]"
            )}
          >
            <span>{isGold ? "View All Gold" : "View All Silver"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
