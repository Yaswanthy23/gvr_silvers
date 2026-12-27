import { AlbumsManager } from "@/components/admin/AlbumsManager";
import { listAlbumsByMetal } from "@/lib/db/albums.repo";
import { listCategoriesByMetal } from "@/lib/db/categories.repo";
import type { AlbumRecord, CategoryRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminAlbumsPage() {
  let albums: AlbumRecord[] = [];
  let categories: CategoryRecord[] = [];

  try {
    const [gAlbums, sAlbums, gCats, sCats] = await Promise.all([
      listAlbumsByMetal("gold"),
      listAlbumsByMetal("silver"),
      listCategoriesByMetal("gold"),
      listCategoriesByMetal("silver"),
    ]);
    albums = [...gAlbums, ...sAlbums];
    categories = [...gCats, ...sCats];
  } catch {
    albums = [];
    categories = [];
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DEC9A7] pb-4">
        <h1 className="font-display text-3xl text-[#4A1219]">Albums &amp; Bulk Upload</h1>
        <p className="text-xs text-[#6E5A52]">
          Create jewellery albums, then open any album to bulk upload up to 50 images directly to S3.
        </p>
      </div>
      <AlbumsManager initialAlbums={albums} categories={categories} />
    </div>
  );
}

