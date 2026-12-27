import type { Metadata } from "next";
import Link from "next/link";
import { AlbumCard } from "@/components/public/AlbumCard";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { loadMetalLandingData } from "@/lib/db/catalogue.service";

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
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
      <OrnamentalDivider label="All Collections" />
      <p className="mt-3 text-center text-sm text-[#6E5A52] max-w-xl mx-auto">
        Explore our curated Gold and Silver albums. Open any album to browse designs, share directly, or enquire on WhatsApp.
      </p>

      {/* Gold / Silver Filter Tabs */}
      <div className="mt-8 flex items-center justify-center gap-3">
        {[
          { key: "all", label: "All Albums", href: "/collections" },
          { key: "gold", label: "Gold", href: "/collections?metal=gold" },
          { key: "silver", label: "Silver", href: "/collections?metal=silver" },
        ].map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            className={`px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] border transition ${
              activeMetal === tab.key
                ? "bg-[#4A1219] text-[#FAF4EB] border-[#4A1219]"
                : "border-[#DEC9A7] text-[#4A1219] hover:border-[#C89D58]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {albums.length > 0 ? (
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {albums.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      ) : (
        <div className="mt-12 border border-[#DEC9A7] bg-[#F4EADC] px-6 py-16 text-center">
          <p className="font-display text-2xl text-[#4A1219]">
            No published albums yet.
          </p>
          <p className="mt-2 text-xs text-[#6E5A52]">
            Albums created and published in the GVR Admin Dashboard will appear here immediately.
          </p>
        </div>
      )}
    </div>
  );
}

