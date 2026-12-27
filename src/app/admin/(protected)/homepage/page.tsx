import { HomepageEditor } from "@/components/admin/HomepageEditor";
import { DEFAULT_HOMEPAGE_CONFIG } from "@/lib/db/defaults";
import { getHomepageConfig } from "@/lib/db/settings.repo";

export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  let config = DEFAULT_HOMEPAGE_CONFIG;
  try {
    config = await getHomepageConfig();
  } catch {
    config = DEFAULT_HOMEPAGE_CONFIG;
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DEC9A7] pb-4">
        <h1 className="font-display text-3xl text-[#4A1219]">Homepage Configuration</h1>
        <p className="text-xs text-[#6E5A52]">
          Customize hero carousel slides, headlines, and announcement copy stored in DynamoDB.
        </p>
      </div>
      <HomepageEditor initialConfig={config} />
    </div>
  );
}

