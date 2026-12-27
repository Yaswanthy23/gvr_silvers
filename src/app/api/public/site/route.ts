import { NextResponse } from "next/server";
import { DEFAULT_HOMEPAGE_CONFIG, DEFAULT_SITE_SETTINGS } from "@/lib/db/defaults";
import { getHomepageConfig, getSiteSettings } from "@/lib/db/settings.repo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [settings, homepage] = await Promise.all([
      getSiteSettings(),
      getHomepageConfig(),
    ]);
    return NextResponse.json({ settings, homepage });
  } catch {
    return NextResponse.json({
      settings: DEFAULT_SITE_SETTINGS,
      homepage: DEFAULT_HOMEPAGE_CONFIG,
      fallback: true,
    });
  }
}

