import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  deleteCategory,
  getCategoryById,
  updateCategory,
} from "@/lib/db/categories.repo";
import { isValidMetal } from "@/lib/utils";
import { categoryUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = categoryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category update payload." },
        { status: 400 }
      );
    }

    const { metal, ...patch } = parsed.data;
    const category = await updateCategory(metal, id, patch);
    return NextResponse.json({ category });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update category.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const metalParam = searchParams.get("metal");
    let metal: "gold" | "silver";

    if (metalParam && isValidMetal(metalParam)) {
      metal = metalParam;
    } else {
      const existing = await getCategoryById(id);
      if (!existing) {
        return NextResponse.json({ error: "Category not found." }, { status: 404 });
      }
      metal = existing.metal;
    }

    await deleteCategory(metal, id);
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete category.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
