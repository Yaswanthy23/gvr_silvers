import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumCard } from "@/components/public/AlbumCard";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { loadCategoryPageData } from "@/lib/db/catalogue.service";
import { resolveMediaUrl } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ categorySlug: string }>;
}): Promise<Metadata> {
  const { categorySlug } = await context.params;
  const { category } = await loadCategoryPageData("silver", categorySlug);
  if (!category) return { title: "Silver Category" };
  const image = resolveMediaUrl(category.coverImageKey) || "/images/showcase-silver.jpg";
  return {
    title: `${category.name} — Silver Collection`,
    description: category.description || `Browse ${category.name} silver albums at GVR Gold & Silver.`,
    openGraph: {
      title: `${category.name} | GVR Gold & Silver`,
      description: category.description || `Curated ${category.name} silver jewellery.`,
      images: [{ url: image }],
    },
  };
}

export default async function SilverCategoryPage(context: {
  params: Promise<{ categorySlug: string }>;
}) {
  const { categorySlug } = await context.params;
  const { category, albums, allCategories } = await loadCategoryPageData("silver", categorySlug);
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <div className="text-xs uppercase tracking-[0.16em] text-[#7A5326] mb-6 flex items-center gap-2">
        <Link href="/" className="hover:text-[#4A1219]">Home</Link>
        <span>/</span>
        <Link href="/silver" className="hover:text-[#4A1219]">Silver</Link>
        <span>/</span>
        <span className="text-[#4A1219] font-semibold">{category.name}</span>
      </div>

      <OrnamentalDivider label={category.name} />
      {category.description && (
        <p className="mt-3 text-center text-sm text-[#6E5A52] max-w-2xl mx-auto">
          {category.description}
        </p>
      )}

      {allCategories.length > 1 && (
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {allCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/silver/${cat.slug}`}
              className={`px-4 py-1.5 text-xs uppercase tracking-[0.16em] border transition ${
                cat.id === category.id
                  ? "bg-[#4A1219] text-[#FAF4EB] border-[#4A1219]"
                  : "border-[#DEC9A7] text-[#4A1219] hover:border-[#C89D58]"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-12">
        {albums.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : (
          <div className="border border-[#DEC9A7] bg-[#F4EADC] px-6 py-12 text-center">
            <p className="font-display text-2xl text-[#4A1219]">
              No albums in {category.name} yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

