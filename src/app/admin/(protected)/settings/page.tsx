import { SettingsEditor } from "@/components/admin/SettingsEditor";
import { safeGetSiteSettings } from "@/lib/db/catalogue.service";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await safeGetSiteSettings();

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DEC9A7] pb-4">
        <h1 className="font-display text-3xl text-[#4A1219]">Website Settings</h1>
        <p className="text-xs text-[#6E5A52]">
          Manage WhatsApp enquiry number, showroom contact info, social links, and brand details.
        </p>
      </div>
      <SettingsEditor initialSettings={settings} />
    </div>
  );
}

