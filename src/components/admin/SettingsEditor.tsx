"use client";

import { Save } from "lucide-react";
import { useState } from "react";
import type { SiteSettings } from "@/lib/types";

export function SettingsEditor({ initialSettings }: { initialSettings: SiteSettings }) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save settings.");
      setSettings(data.settings);
      setMessage("Website settings saved to DynamoDB.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <div className="border border-[#DEC9A7] bg-[#FAF4EB] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <h2 className="font-display text-2xl text-[#4A1219]">Brand &amp; WhatsApp Settings</h2>
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Official Business Name
          </label>
          <input
            value={settings.brandName}
            onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            WhatsApp Number (with country code, e.g. 919876543210)
          </label>
          <input
            value={settings.whatsappNumber}
            onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Default WhatsApp Message
          </label>
          <input
            value={settings.whatsappDefaultMessage}
            onChange={(e) =>
              setSettings({ ...settings, whatsappDefaultMessage: e.target.value })
            }
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Display Phone Number
          </label>
          <input
            value={settings.phoneNumber}
            onChange={(e) => setSettings({ ...settings, phoneNumber: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Email Address
          </label>
          <input
            type="email"
            value={settings.email}
            onChange={(e) => setSettings({ ...settings, email: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Address
          </label>
          <input
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            City / State
          </label>
          <input
            value={settings.cityState}
            onChange={(e) => setSettings({ ...settings, cityState: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Store Hours
          </label>
          <input
            value={settings.storeHours}
            onChange={(e) => setSettings({ ...settings, storeHours: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Instagram Handle
          </label>
          <input
            value={settings.instagramHandle}
            onChange={(e) => setSettings({ ...settings, instagramHandle: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Instagram URL
          </label>
          <input
            value={settings.instagramUrl}
            onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Facebook URL
          </label>
          <input
            value={settings.facebookUrl}
            onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Footer About Paragraph
          </label>
          <textarea
            rows={3}
            value={settings.footerAbout}
            onChange={(e) => setSettings({ ...settings, footerAbout: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
      </div>

      {error && <p className="text-red-700">{error}</p>}
      {message && <p className="text-emerald-800">{message}</p>}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 bg-[#4A1219] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF4EB] hover:bg-[#360C11] disabled:opacity-50 cursor-pointer"
      >
        <Save className="h-4 w-4" />
        {saving ? "Saving..." : "Save Website Settings"}
      </button>
    </form>
  );
}

