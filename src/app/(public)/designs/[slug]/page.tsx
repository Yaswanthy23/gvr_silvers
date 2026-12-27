import { ArrowLeft, Award, Sparkles, Tag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DesignCard } from "@/components/public/DesignCard";
import { DesignGallery } from "@/components/public/DesignGallery";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { ShareButton } from "@/components/public/ShareButton";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";
import { loadDesignPageData } from "@/lib/db/catalogue.service";
import { getSiteUrl } from "@/lib/env";
import { resolveMediaUrl } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const { design } = await loadDesignPageData(slug);
  if (!design) return { title: "Design Not Found" };

  const image =
    resolveMediaUrl(design.primaryImageKey || design.primaryThumbKey) ||
    (design.metal === "silver" ? "/images/showcase-silver.jpg" : "/images/showcase-gold.jpg");

  return {
    title: `${design.title} (${design.designCode})`,
    description:
      design.description ||
      `${design.title} in ${design.purity || design.metal}. Enquire directly with GVR Gold & Silver on WhatsApp.`,
    openGraph: {
      title: `${design.title} (${design.designCode}) | GVR Gold & Silver`,
      description:
        design.description ||
        `Handcrafted ${design.metal} design from GVR Gold & Silver.`,
      url: `${getSiteUrl()}/designs/${design.slug}`,
      images: [
        {
          url: image,
          width: 1200,
          height: 1500,
          alt: `${design.title} — GVR Gold & Silver`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${design.title} (${design.designCode})`,
      description: design.description || "GVR Gold & Silver Heritage Jewellery",
      images: [image],
    },
  };
}

export default async function DesignDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const { design, relatedDesigns, settings } = await loadDesignPageData(slug);
  if (!design) notFound();

  const shareUrl = `${getSiteUrl()}/designs/${design.slug}`;
  const whatsappMessage = [
    `Namaste GVR Gold & Silver, I would like to enquire about this design:`,
    `• Design: ${design.title}`,
    `• Code: ${design.designCode}`,
    `• Metal: ${design.metal.toUpperCase()}`,
    design.purity ? `• Purity: ${design.purity}` : null,
    design.weightApprox ? `• Approx Weight: ${design.weightApprox}` : null,
    `• Link: ${shareUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      {/* Breadcrumb */}
      <div className="text-xs uppercase tracking-[0.16em] text-[#7A5326] mb-6 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#4A1219]">Home</Link>
        <span>/</span>
        <Link href={`/${design.metal}`} className="hover:text-[#4A1219] capitalize">
          {design.metal}
        </Link>
        {design.albumSlug && design.albumTitle && (
          <>
            <span>/</span>
            <Link href={`/albums/${design.albumSlug}`} className="hover:text-[#4A1219]">
              {design.albumTitle}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#4A1219] font-semibold">{design.designCode}</span>
      </div>

      {/* Main Split Design View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-6">
          <DesignGallery
            title={design.title}
            designCode={design.designCode}
            slug={design.slug}
            images={design.images}
            fallbackKey={design.primaryImageKey || design.primaryThumbKey}
          />
        </div>

        <div className="lg:col-span-6 lg:sticky lg:top-32 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                  design.metal === "gold"
                    ? "bg-[#C89D58] text-[#2E1A18]"
                    : "bg-[#4A1219] text-[#FAF4EB]"
                }`}
              >
                {design.metal}
              </span>
              {design.purity && (
                <span className="border border-[#C89D58] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A5326]">
                  {design.purity}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl text-[#4A1219] font-medium leading-tight">
              {design.title}
            </h1>
            <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[#95692B] font-semibold">
              Design Code: {design.designCode}
            </p>
          </div>

          {design.description && (
            <p className="text-sm text-[#4E3632] leading-relaxed border-t border-b border-[#DEC9A7] py-5">
              {design.description}
            </p>
          )}

          {/* Specification Cards (NO pricing/cart) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="border border-[#DEC9A7] bg-[#F4EADC] p-4 flex items-start gap-3">
              <Award className="h-4 w-4 text-[#95692B] shrink-0 mt-0.5" />
              <div>
                <p className="uppercase tracking-[0.14em] text-[#7A5326] text-[10px]">Purity</p>
                <p className="font-semibold text-[#4A1219] mt-0.5">
                  {design.purity || (design.metal === "gold" ? "22K Hallmarked" : "92.5 Sterling")}
                </p>
              </div>
            </div>
            {design.weightApprox && (
              <div className="border border-[#DEC9A7] bg-[#F4EADC] p-4 flex items-start gap-3">
                <Sparkles className="h-4 w-4 text-[#95692B] shrink-0 mt-0.5" />
                <div>
                  <p className="uppercase tracking-[0.14em] text-[#7A5326] text-[10px]">
                    Approx. Weight
                  </p>
                  <p className="font-semibold text-[#4A1219] mt-0.5">{design.weightApprox}</p>
                </div>
              </div>
            )}
            {design.categoryName && (
              <div className="border border-[#DEC9A7] bg-[#F4EADC] p-4 flex items-start gap-3">
                <Tag className="h-4 w-4 text-[#95692B] shrink-0 mt-0.5" />
                <div>
                  <p className="uppercase tracking-[0.14em] text-[#7A5326] text-[10px]">Category</p>
                  <p className="font-semibold text-[#4A1219] mt-0.5">{design.categoryName}</p>
                </div>
              </div>
            )}
          </div>

          {/* WhatsApp Enquiry + Share */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <WhatsAppButton
              phone={settings.whatsappNumber}
              message={whatsappMessage}
              label="Enquire on WhatsApp"
              className="flex-1"
            />
            <ShareButton
              title={`${design.title} (${design.designCode}) — GVR Gold & Silver`}
              text={`Look at this ${design.metal} design from GVR Gold & Silver`}
              path={`/designs/${design.slug}`}
              label="Share Design"
            />
          </div>

          <p className="text-[11px] text-[#6E5A52] leading-relaxed">
            For current gold/silver rates, custom sizing, or in-store viewing at {settings.brandName}, tap &ldquo;Enquire on WhatsApp&rdquo; to connect directly with our team.
          </p>

          {design.albumSlug && (
            <Link
              href={`/albums/${design.albumSlug}`}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#4A1219] hover:text-[#95692B] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {design.albumTitle || "Album"}
            </Link>
          )}
        </div>
      </div>

      {/* Related Designs */}
      {relatedDesigns.length > 0 && (
        <section className="mt-20">
          <OrnamentalDivider label="More From This Album" />
          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-5">
            {relatedDesigns.slice(0, 4).map((item) => (
              <DesignCard key={item.id} design={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

