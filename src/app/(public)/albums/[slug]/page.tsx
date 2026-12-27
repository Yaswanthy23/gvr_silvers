import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DesignCard } from "@/components/public/DesignCard";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { ShareButton } from "@/components/public/ShareButton";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";
import { loadAlbumPageData } from "@/lib/db/catalogue.service";
import { getSiteUrl } from "@/lib/env";
import { resolveMediaUrl } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const { album } = await loadAlbumPageData(slug);
  if (!album) return { title: "Album Not Found" };

  const image =
    resolveMediaUrl(album.coverImageKey || album.coverThumbKey) ||
    (album.metal === "silver" ? "/images/showcase-silver.jpg" : "/images/showcase-gold.jpg");

  return {
    title: `${album.title} — ${album.metal.toUpperCase()} Album`,
    description:
      album.description ||
      `Explore ${album.designCount} handcrafted ${album.metal} designs in ${album.title} at GVR Gold & Silver.`,
    openGraph: {
      title: `${album.title} | GVR Gold & Silver`,
      description:
        album.description ||
        `Browse the ${album.title} ${album.metal} jewellery album from GVR Gold & Silver.`,
      url: `${getSiteUrl()}/albums/${album.slug}`,
      images: [
        {
          url: image,
          width: 1200,
          height: 1500,
          alt: `${album.title} — GVR Gold & Silver`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${album.title} | GVR Gold & Silver`,
      description: album.description || `Explore ${album.title} at GVR Gold & Silver.`,
      images: [image],
    },
  };
}

export default async function AlbumDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const { album, designs, settings } = await loadAlbumPageData(slug);
  if (!album) notFound();

  const shareUrl = `${getSiteUrl()}/albums/${album.slug}`;
  const whatsappMessage = `Namaste GVR Gold & Silver, I would like to enquire about the "${album.title}" (${album.metal.toUpperCase()}) album.\n${shareUrl}`;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      {/* Breadcrumb */}
      <div className="text-xs uppercase tracking-[0.16em] text-[#7A5326] mb-6 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#4A1219]">Home</Link>
        <span>/</span>
        <Link href={`/${album.metal}`} className="hover:text-[#4A1219] capitalize">
          {album.metal}
        </Link>
        {album.categorySlug && album.categoryName && (
          <>
            <span>/</span>
            <Link href={`/${album.metal}/${album.categorySlug}`} className="hover:text-[#4A1219]">
              {album.categoryName}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#4A1219] font-semibold">{album.title}</span>
      </div>

      {/* Album Header */}
      <div className="border border-[#DEC9A7] bg-[#F4EADC] px-6 sm:px-10 py-10 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#95692B]">
          {album.metal} Collection {album.categoryName ? `• ${album.categoryName}` : ""}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-5xl text-[#4A1219] font-medium">
          {album.title}
        </h1>
        {album.description && (
          <p className="mt-3 max-w-2xl mx-auto text-sm text-[#6E5A52] leading-relaxed">
            {album.description}
          </p>
        )}
        <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[#7A5326]">
          {designs.length} {designs.length === 1 ? "Design" : "Designs"} in this album
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <WhatsAppButton
            phone={settings.whatsappNumber}
            message={whatsappMessage}
            label="Enquire About Album"
          />
          <ShareButton
            title={`${album.title} — GVR Gold & Silver`}
            text={`Explore the ${album.title} collection at GVR Gold & Silver`}
            path={`/albums/${album.slug}`}
            label="Share Album"
          />
        </div>
      </div>

      {/* Designs Grid */}
      <div className="mt-12">
        <OrnamentalDivider label="Designs in Album" />
        {designs.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {designs.map((design) => (
              <DesignCard key={design.id} design={design} />
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-[#DEC9A7] bg-[#FAF4EB] px-6 py-14 text-center">
            <p className="font-display text-2xl text-[#4A1219]">
              Designs are being added to this album.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

