import { NextRequest, NextResponse } from "next/server";
import { listAlbumsByCategory } from "@/lib/db/albums.repo";
import { loadMetalLandingData } from "@/lib/db/catalogue.service";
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

    const { categories, albums, designs } = await loadMetalLandingData(metalParam);

    if (type === "categories") {
      return NextResponse.json({ categories });
    }

    if (type === "designs") {
      return NextResponse.json({ designs });
    }

    return NextResponse.json({ categories, albums });
  } catch (err) {
    console.error("Public catalogue query failed:", err);
    return NextResponse.json(
      { error: "Unable to load catalogue data right now." },
      { status: 500 }
    );
  }
}

