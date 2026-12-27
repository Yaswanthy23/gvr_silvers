import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { deleteS3Objects } from "@/lib/aws/s3";
import {
  deleteDesign,
  getDesignDetailById,
  updateDesign,
} from "@/lib/db/designs.repo";
import { designUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const design = await getDesignDetailById(id);
    if (!design) {
      return NextResponse.json({ error: "Design not found." }, { status: 404 });
    }
    return NextResponse.json({ design });
  } catch {
    return NextResponse.json({ error: "Failed to load design." }, { status: 500 });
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
    const parsed = designUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid design update payload." },
        { status: 400 }
      );
    }
    const design = await updateDesign(id, parsed.data);
    return NextResponse.json({ design });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update design.";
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
    const { deletedImageKeys } = await deleteDesign(id);
    if (deletedImageKeys.length > 0) {
      try {
        await deleteS3Objects(deletedImageKeys);
      } catch (s3Err) {
        console.warn("Design metadata deleted, but S3 cleanup encountered warning:", s3Err);
      }
    }
    return NextResponse.json({ deleted: true, id, deletedImageKeys });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete design.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

