import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getHomepageConfig, saveHomepageConfig } from "@/lib/db/settings.repo";
import { homepageConfigSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const homepage = await getHomepageConfig();
    return NextResponse.json({ homepage });
  } catch {
    return NextResponse.json({ error: "Failed to load homepage configuration." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = homepageConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid homepage configuration." },
        { status: 400 }
      );
    }
    const homepage = await saveHomepageConfig(parsed.data);
    return NextResponse.json({ homepage });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save homepage configuration.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

