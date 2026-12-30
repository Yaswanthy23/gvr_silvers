import type { Metadata } from "next";
import Link from "next/link";
import { AlbumCard } from "@/components/public/AlbumCard";
import { loadMetalLandingData } from "@/lib/db/catalogue.service";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Curated Collections",
  description:
    "Browse every Gold and Silver jewellery album curated by GVR Gold & Silver.",
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ metal?: string }>;
}) {
  const { metal } = await searchParams;
  const activeMetal = metal === "gold" || metal === "silver" ? metal : "all";

  const [goldData, silverData] = await Promise.all([
    loadMetalLandingData("gold"),
    loadMetalLandingData("silver"),
  ]);

  const albums =
    activeMetal === "gold"
      ? goldData.albums
      : activeMetal === "silver"
        ? silverData.albums
        : [...goldData.albums, ...silverData.albums];

  return (
    <div className="bg-[#FAF4EB]">
      {/* Rounded Collections Header Card aligned with Floating Navbar */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4">
        <div
          className={cn(
            "relative overflow-hidden rounded-2xl border px-6 sm:px-10 py-10 sm:py-12 text-center shadow-[0_18px_44px_-22px_rgba(38,8,12,0.5)] transition-colors",
            activeMetal === "silver"
              ? "border-[#9AA5B4]/45 bg-gradient-to-br from-[#232A36] via-[#1C222D] to-[#161B24] text-[#F5F7FA]"
              : "border-[#C89D58]/40 bg-gradient-to-br from-[#431118] via-[#360C11] to-[#26070B] text-[#FAF4EB]"
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-xl border border-white/15"
          />
          <p
            className={cn(
              "relative z-10 text-[10px] font-semibold uppercase tracking-[0.28em]",
              activeMetal === "silver" ? "text-[#CBD3DF]" : "text-[#DFC084]"
            )}
          >
            Curated Catalogue
          </p>
          <h1 className="relative z-10 mt-2 font-display text-4xl sm:text-5xl font-medium">
            All{" "}
            <span
              className={cn(
                "italic font-normal",
                activeMetal === "silver" ? "text-[#DCE1E8]" : "text-[#DFC084]"
              )}
            >
              Collections
            </span>
          </h1>
          <p className="relative z-10 mt-3 text-xs sm:text-sm text-white/80 max-w-lg mx-auto leading-relaxed">
            Explore curated Gold and Silver albums. Open any album to browse designs, share directly, or enquire on WhatsApp.
          </p>

          {/* Single Unified Filter Switch */}
          <div className="relative z-10 mt-6 inline-grid grid-cols-3 w-full max-w-[320px] rounded-xl border border-white/20 bg-black/25 p-1 backdrop-blur-xs">
            {[
              { key: "all", label: "All", href: "/collections" },
              { key: "gold", label: "Gold", href: "/collections?metal=gold" },
              { key: "silver", label: "Silver", href: "/collections?metal=silver" },
            ].map((tab) => {
              const isActive = activeMetal === tab.key;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  className={cn(
                    "inline-flex h-9 items-center justify-center rounded-lg font-sans text-[11px] font-bold uppercase tracking-[0.15em] transition-all",
                    isActive
                      ? tab.key === "gold"
                        ? "bg-gradient-to-b from-[#E1BF7A] to-[#BC8E3E] text-[#241306] shadow-xs"
                        : tab.key === "silver"
                          ? "bg-gradient-to-b from-[#F2F4F7] to-[#BCC4D0] text-[#1A2029] shadow-xs"
                          : "bg-[#FAF4EB] text-[#360C11] shadow-xs"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12">
        {albums.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#DEC9A7] bg-[#F4EADC] px-6 py-16 text-center">
            <p className="font-display text-2xl text-[#4A1219]">
              No published albums yet.
            </p>
            <p className="mt-2 text-xs text-[#6E5A52]">
              Albums created and published in the GVR Admin Dashboard will appear here immediately.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
