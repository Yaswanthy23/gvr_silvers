import { notFound } from "next/navigation";
import { AlbumDetailManager } from "@/components/admin/AlbumDetailManager";
import { getAlbumWithDesigns } from "@/lib/db/designs.repo";

export const dynamic = "force-dynamic";

export default async function AdminAlbumDetailPage(context: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await context.params;
  let data;
  try {
    data = await getAlbumWithDesigns(id);
  } catch {
    notFound();
  }
  if (!data.album) notFound();

  return <AlbumDetailManager initialAlbum={data.album} initialDesigns={data.designs} />;
}

