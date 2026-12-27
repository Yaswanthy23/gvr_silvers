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
    <div>
      {/* Metal Hero Banner */}
      <section className="relative bg-[#4A1219] text-[#FAF4EB] overflow-hidden border-b border-[#C89D58]/40">
        <img
          src="/images/showcase-gold.jpg"
          alt="GVR Gold Collection"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-20 text-center">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#DFC084] font-semibold">
            GVR Gold &amp; Silver
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl font-medium">
            Gold Collection
          </h1>
          <p className="mt-4 max-w-xl mx-auto text-sm text-[#FAF4EB]/85">
            Discover hallmarked bridal harams, antique temple necklaces, jhumkas, bangles, and heirloom designs.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <span className="bg-[#C89D58] px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#2E1A18]">
              Gold
            </span>
            <Link
              href="/silver"
              className="border border-[#C89D58]/70 px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF4EB] hover:bg-[#5F1A22] transition"
            >
              Switch to Silver
            </Link>
          </div>
        </div>
      </section>

      {/* Dynamic Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
          <OrnamentalDivider label="Gold Categories" />
          <div className="mt-10">
            <CategoryRingRow categories={categories} fallbackImage="/images/showcase-gold.jpg" />
          </div>
        </section>
      )}

      {/* Gold Albums Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <OrnamentalDivider label="Gold Albums" />
        {albums.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-[#DEC9A7] bg-[#F4EADC] px-6 py-14 text-center">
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

