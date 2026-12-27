import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createCategory, listCategoriesByMetal } from "@/lib/db/categories.repo";
import { isValidMetal } from "@/lib/utils";
import { categoryCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const metal = searchParams.get("metal");

  try {
    if (metal) {
      if (!isValidMetal(metal)) {
        return NextResponse.json({ error: "Invalid metal." }, { status: 400 });
      }
      const categories = await listCategoriesByMetal(metal);
      return NextResponse.json({ categories });
    }

    const [gold, silver] = await Promise.all([
      listCategoriesByMetal("gold"),
      listCategoriesByMetal("silver"),
    ]);
    return NextResponse.json({ categories: [...gold, ...silver] });
  } catch (err) {
    console.error("Admin categories GET error:", err);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = categoryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category payload." },
        { status: 400 }
      );
    }

    const category = await createCategory(parsed.data);
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create category.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

