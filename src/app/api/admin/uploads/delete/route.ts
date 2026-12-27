import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { deleteS3Objects } from "@/lib/aws/s3";
import { deleteMediaSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function DELETE(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = deleteMediaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid media delete request." },
        { status: 400 }
      );
    }

    const result = await deleteS3Objects(parsed.data.keys);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete S3 objects.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

