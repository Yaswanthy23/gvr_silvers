import type { Metadata } from "next";
import Link from "next/link";
import { AlbumCard } from "@/components/public/AlbumCard";
import { CategoryRingRow } from "@/components/public/CategoryRingRow";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";
import { loadMetalLandingData } from "@/lib/db/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gold Jewellery Collection",
  description:
    "Explore hallmarked gold necklaces, harams, jhumkas, bangles, and bridal albums at GVR Gold & Silver.",
};

export default async function GoldLandingPage() {
  const { categories, albums, settings } = await loadMetalLandingData("gold");

  return (
    <div className="bg-[#FAF4EB]">
      {/* Rounded Editorial Gold Banner aligned with Floating Navbar */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4">
        <div className="relative overflow-hidden rounded-2xl border border-[#C89D58]/40 bg-[#3A1117] text-[#FAF4EB] shadow-[0_18px_44px_-22px_rgba(38,8,12,0.52)]">
          <img
            src="/images/showcase-gold.jpg"
            alt="GVR Gold Collection"
            className="absolute inset-0 h-full w-full object-cover object-[center_45%] opacity-40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#24070B]/92 via-[#360C11]/72 to-[#2E090E]/55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#DFC084]/20"
          />

          <div className="relative z-10 px-6 sm:px-10 py-11 sm:py-14 lg:py-16 text-center">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#DFC084] font-semibold">
              GVR Gold &amp; Silver
            </p>
            <h1 className="mt-2.5 font-display text-4xl sm:text-5xl lg:text-6xl font-medium">
              Gold <span className="italic font-normal text-[#DFC084]">Collection</span>
            </h1>
            <p className="mt-3 max-w-lg mx-auto text-xs sm:text-sm text-[#FAF4EB]/84 leading-relaxed">
              Hallmarked bridal harams, antique temple necklaces, jhumkas, bangles, and heirloom designs.
            </p>

            {/* Unified Metal Switcher */}
            <div className="mt-6 inline-grid grid-cols-2 w-full max-w-[260px] rounded-xl border border-[#DFC084]/40 bg-[#24070B]/65 p-1 backdrop-blur-xs">
              <span
                aria-current="page"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-gradient-to-b from-[#E1BF7A] to-[#BC8E3E] font-sans text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#241306] shadow-xs"
              >
                Gold
              </span>
              <Link
                href="/silver"
                className="inline-flex h-9 items-center justify-center rounded-lg font-sans text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#FAF4EB]/85 hover:text-[#FAF4EB] hover:bg-[#FAF4EB]/10 transition"
              >
                Silver
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-12 pb-6 sm:pt-14 sm:pb-8">
          <OrnamentalDivider label="Gold Categories" />
          <div className="mt-8 sm:mt-10">
            <CategoryRingRow categories={categories} fallbackImage="/images/showcase-gold.jpg" />
          </div>
        </section>
      )}

      {/* Gold Albums Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-14">
        <OrnamentalDivider label="Gold Albums" />
        {albums.length > 0 ? (
          <div className="mt-8 sm:mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#DEC9A7] bg-[#F4EADC] px-6 py-14 text-center">
            <p className="font-display text-2xl text-[#4A1219]">
              Gold albums will appear here once published.
            </p>
            <p className="mt-2 text-xs text-[#6E5A52]">
              Contact our showroom directly on WhatsApp for our latest in-store gold designs.
            </p>
            <div className="mt-6">
              <WhatsAppButton
                phone={settings.whatsappNumber}
                message="Namaste GVR Gold & Silver, please share your latest Gold jewellery designs."
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
