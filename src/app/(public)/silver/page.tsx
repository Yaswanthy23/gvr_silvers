import type { Metadata } from "next";
import Link from "next/link";
import { AlbumCard } from "@/components/public/AlbumCard";
import { CategoryRingRow } from "@/components/public/CategoryRingRow";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";
import { loadMetalLandingData } from "@/lib/db/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Silver Jewellery Collection",
  description:
    "Explore sterling silver ornaments, antique silver necklaces, anklets, bangles, and gift articles at GVR Gold & Silver.",
};

export default async function SilverLandingPage() {
  const { categories, albums, settings } = await loadMetalLandingData("silver");

  return (
    <div className="bg-[#FAF4EB]">
      {/* Rounded Editorial Sterling-Silver Banner aligned with Floating Navbar */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4">
        <div className="relative overflow-hidden rounded-2xl border border-[#9AA5B4]/45 bg-[#202631] text-[#F5F7FA] shadow-[0_18px_44px_-22px_rgba(24,30,40,0.52)]">
          <img
            src="/images/showcase-silver.jpg"
            alt="GVR Silver Collection"
            className="absolute inset-0 h-full w-full object-cover object-[center_45%] opacity-40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161B23]/92 via-[#212834]/72 to-[#1D232E]/55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#D4DAE3]/22"
          />

          <div className="relative z-10 px-6 sm:px-10 py-11 sm:py-14 lg:py-16 text-center">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#CBD3DF] font-semibold">
              GVR Gold &amp; Silver
            </p>
            <h1 className="mt-2.5 font-display text-4xl sm:text-5xl lg:text-6xl font-medium">
              Silver <span className="italic font-normal text-[#DCE1E8]">Collection</span>
            </h1>
            <p className="mt-3 max-w-lg mx-auto text-xs sm:text-sm text-[#E8ECF1]/84 leading-relaxed">
              Refined sterling silver jewellery, antique oxidised sets, anklets, bangles, idols, and pooja creations.
            </p>

            {/* Unified Metal Switcher */}
            <div className="mt-6 inline-grid grid-cols-2 w-full max-w-[260px] rounded-xl border border-[#CBD3DF]/35 bg-[#151A22]/65 p-1 backdrop-blur-xs">
              <Link
                href="/gold"
                className="inline-flex h-9 items-center justify-center rounded-lg font-sans text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#E8ECF1]/85 hover:text-white hover:bg-white/10 transition"
              >
                Gold
              </Link>
              <span
                aria-current="page"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-gradient-to-b from-[#F2F4F7] to-[#BCC4D0] font-sans text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#1A2029] shadow-xs"
              >
                Silver
              </span>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-12 pb-6 sm:pt-14 sm:pb-8">
          <OrnamentalDivider label="Silver Categories" />
          <div className="mt-8 sm:mt-10">
            <CategoryRingRow categories={categories} fallbackImage="/images/showcase-silver.jpg" />
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-14">
        <OrnamentalDivider label="Silver Albums" />
        {albums.length > 0 ? (
          <div className="mt-8 sm:mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#CDD4DE] bg-[#F2F4F7] px-6 py-14 text-center">
            <p className="font-display text-2xl text-[#1F2530]">
              Silver albums will appear here once published.
            </p>
            <p className="mt-2 text-xs text-[#586272]">
              Message us on WhatsApp to browse our newest sterling silver showroom arrivals.
            </p>
            <div className="mt-6">
              <WhatsAppButton
                phone={settings.whatsappNumber}
                message="Namaste GVR Gold & Silver, please share your latest Silver jewellery designs."
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
