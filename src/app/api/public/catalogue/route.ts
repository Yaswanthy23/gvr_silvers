import { NextRequest, NextResponse } from "next/server";
import { listAlbumsByCategory, listAlbumsByMetal } from "@/lib/db/albums.repo";
import { listCategoriesByMetal } from "@/lib/db/categories.repo";
import { listDesignsByMetal } from "@/lib/db/designs.repo";
import { isValidMetal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const metalParam = searchParams.get("metal") || "gold";
  const categoryId = searchParams.get("categoryId");
  const type = searchParams.get("type") || "overview";

  if (!isValidMetal(metalParam)) {
    return NextResponse.json({ error: "Invalid metal parameter. Use 'gold' or 'silver'." }, { status: 400 });
  }

  try {
    if (categoryId) {
      const albums = await listAlbumsByCategory(categoryId, { status: "published" });
      return NextResponse.json({ albums });
    }

    if (type === "categories") {
      const categories = await listCategoriesByMetal(metalParam, { activeOnly: true });
      return NextResponse.json({ categories });
    }

    if (type === "designs") {
      const designs = await listDesignsByMetal(metalParam, { status: "published", limit: 60 });
      return NextResponse.json({ designs });
    }

    const [categories, albums] = await Promise.all([
      listCategoriesByMetal(metalParam, { activeOnly: true }),
      listAlbumsByMetal(metalParam, { status: "published", limit: 60 }),
    ]);

    return NextResponse.json({ categories, albums });
  } catch (err) {
    console.error("Public catalogue query failed:", err);
    return NextResponse.json(
      { error: "Unable to load catalogue data right now." },
      { status: 500 }
    );
  }
}

