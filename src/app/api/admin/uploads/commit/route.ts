import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { commitUploadedImages } from "@/lib/db/designs.repo";
import { commitBatchUploadSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = commitBatchUploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid commit payload." },
        { status: 400 }
      );
    }

    const result = await commitUploadedImages(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to commit uploaded metadata.";
    console.error("Upload commit error:", message);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

