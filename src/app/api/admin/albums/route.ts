import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  createAlbum,
  listAlbumsByCategory,
  listAlbumsByMetal,
} from "@/lib/db/albums.repo";
import { isValidMetal } from "@/lib/utils";
import { albumCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const metal = searchParams.get("metal");
  const categoryId = searchParams.get("categoryId");

  try {
    if (categoryId) {
      const albums = await listAlbumsByCategory(categoryId);
      return NextResponse.json({ albums });
    }

    if (metal) {
      if (!isValidMetal(metal)) {
        return NextResponse.json({ error: "Invalid metal parameter." }, { status: 400 });
      }
      const albums = await listAlbumsByMetal(metal);
      return NextResponse.json({ albums });
    }

    const [gold, silver] = await Promise.all([
      listAlbumsByMetal("gold"),
      listAlbumsByMetal("silver"),
    ]);
    return NextResponse.json({ albums: [...gold, ...silver] });
  } catch (err) {
    console.error("Admin albums GET error:", err);
    return NextResponse.json({ error: "Failed to load albums." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = albumCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid album payload." },
        { status: 400 }
      );
    }

    const album = await createAlbum(parsed.data);
    return NextResponse.json({ album }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create album.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

