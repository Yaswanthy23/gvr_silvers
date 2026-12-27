import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  getAlbumWithDesigns,
  listDesignsByMetal,
} from "@/lib/db/designs.repo";
import { isValidMetal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const albumId = searchParams.get("albumId");
  const metal = searchParams.get("metal");

  try {
    if (albumId) {
      const { album, designs } = await getAlbumWithDesigns(albumId);
      if (!album) {
        return NextResponse.json({ error: "Album not found." }, { status: 404 });
      }
      return NextResponse.json({ album, designs });
    }

    if (metal) {
      if (!isValidMetal(metal)) {
        return NextResponse.json({ error: "Invalid metal parameter." }, { status: 400 });
      }
      const designs = await listDesignsByMetal(metal, { limit: 120 });
      return NextResponse.json({ designs });
    }

    const [gold, silver] = await Promise.all([
      listDesignsByMetal("gold", { limit: 60 }),
      listDesignsByMetal("silver", { limit: 60 }),
    ]);
    return NextResponse.json({ designs: [...gold, ...silver] });
  } catch (err) {
    console.error("Admin designs GET error:", err);
    return NextResponse.json({ error: "Failed to load designs." }, { status: 500 });
  }
}

