import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { deleteAlbum, updateAlbum } from "@/lib/db/albums.repo";
import { getAlbumWithDesigns } from "@/lib/db/designs.repo";
import { albumUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const { album, designs } = await getAlbumWithDesigns(id);
    if (!album) {
      return NextResponse.json({ error: "Album not found." }, { status: 404 });
    }
    return NextResponse.json({ album, designs });
  } catch (err) {
    console.error("Admin album GET error:", err);
    return NextResponse.json({ error: "Failed to load album." }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = albumUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid album update payload." },
        { status: 400 }
      );
    }

    const album = await updateAlbum(id, parsed.data);
    return NextResponse.json({ album });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update album.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    await deleteAlbum(id);
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete album.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

