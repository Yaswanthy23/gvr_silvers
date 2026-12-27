"use client";

import { Loader2, Save, UploadCloud } from "lucide-react";
import { useState } from "react";
import type { HeroCraftConfig, HomepageConfig } from "@/lib/types";

const DEFAULT_CRAFT: HeroCraftConfig = {
  eyebrow: "Handcrafted Heritage • Andhra Pradesh",
  headline: "Timeless Artistry,",
  headlineAccent: "Shaped by Hand.",
  description:
    "Every ornament at GVR Gold & Silver is thoughtfully shaped, engraved, and finished by master South Indian artisans—blending ancestral Andhra craftsmanship with enduring hallmarked purity.",
  goldCtaLabel: "Gold Collection",
  silverCtaLabel: "Silver Collection",
  videoMp4KeyOrUrl: "",
  videoWebmKeyOrUrl: "",
  posterImageKeyOrUrl: "/images/artisan-poster.jpg",
  videoCaption: "Traditional Handmade Craftsmanship • Andhra Pradesh",
  videoAlt:
    "South Indian master goldsmith artisan carefully crafting handmade gold jewellery with traditional tools in an Andhra Pradesh workshop",
};

export function HomepageEditor({ initialConfig }: { initialConfig: HomepageConfig }) {
  const [config, setConfig] = useState<HomepageConfig>({
    ...initialConfig,
    heroCraft: initialConfig.heroCraft ?? DEFAULT_CRAFT,
  });
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState<"mp4" | "webm" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const heroCraft = config.heroCraft ?? DEFAULT_CRAFT;

  function updateCraft(patch: Partial<HeroCraftConfig>) {
    setConfig((prev) => ({
      ...prev,
      heroCraft: { ...(prev.heroCraft ?? DEFAULT_CRAFT), ...patch },
    }));
  }

  async function handleVideoUpload(file: File | null, format: "mp4" | "webm") {
    if (!file) return;
    setError(null);
    setMessage(null);
    const expectedType = format === "webm" ? "video/webm" : "video/mp4";
    if (file.type !== expectedType) {
      setError(`Please select a valid ${expectedType} video file.`);
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError("Optimised hero video must be 25 MB or smaller (10–20s 720p/1080p recommended).");
      return;
    }

    setUploadingVideo(format);
    try {
      const presignRes = await fetch("/api/admin/uploads/presign-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: expectedType,
          sizeBytes: file.size,
        }),
      });
      const presign = await presignRes.json();
      if (!presignRes.ok) {
        throw new Error(presign.error || "Failed to request presigned S3 upload URL.");
      }

      const putRes = await fetch(presign.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": expectedType },
        body: file,
      });
      if (!putRes.ok) {
        throw new Error(`Direct S3 video upload failed (HTTP ${putRes.status}).`);
      }

      if (format === "mp4") {
        updateCraft({ videoMp4KeyOrUrl: presign.key });
      } else {
        updateCraft({ videoWebmKeyOrUrl: presign.key });
      }
      setMessage(`Uploaded ${format.toUpperCase()} video to S3 (${presign.key}). Click Save to publish.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload video.");
    } finally {
      setUploadingVideo(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save homepage configuration.");
      setConfig(data.homepage);
      setMessage("Homepage configuration saved to DynamoDB.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      {/* Artisan Craftsmanship Two-Column Hero Editor */}
      <div className="border border-[#C89D58]/70 bg-[#FAF4EB] p-6 space-y-4">
        <div>
          <h2 className="font-display text-2xl text-[#4A1219]">
            Two-Column Artisan Hero &amp; Craftsmanship Video (S3)
          </h2>
          <p className="text-[11px] text-[#6E5A52] mt-1">
            Left column displays ivory &amp; champagne-gold headline and Gold/Silver CTAs. Right column streams an optimised 10–20s silent looping MP4/WebM video from AWS S3 with an instant static poster fallback.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Eyebrow Label
            </label>
            <input
              value={heroCraft.eyebrow}
              onChange={(e) => updateCraft({ eyebrow: e.target.value })}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Headline
            </label>
            <input
              value={heroCraft.headline}
              onChange={(e) => updateCraft({ headline: e.target.value })}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Headline Accent (Champagne Gold Italic)
            </label>
            <input
              value={heroCraft.headlineAccent}
              onChange={(e) => updateCraft({ headlineAccent: e.target.value })}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Handmade Craftsmanship Description
            </label>
            <textarea
              rows={2}
              value={heroCraft.description}
              onChange={(e) => updateCraft({ description: e.target.value })}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Gold CTA Label
            </label>
            <input
              value={heroCraft.goldCtaLabel}
              onChange={(e) => updateCraft({ goldCtaLabel: e.target.value })}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Silver CTA Label
            </label>
            <input
              value={heroCraft.silverCtaLabel}
              onChange={(e) => updateCraft({ silverCtaLabel: e.target.value })}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>

          {/* Video MP4 S3 Key / URL + Direct Upload */}
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Artisan Video MP4 (S3 Key or URL)
            </label>
            <div className="flex gap-2">
              <input
                value={heroCraft.videoMp4KeyOrUrl}
                onChange={(e) => updateCraft({ videoMp4KeyOrUrl: e.target.value })}
                placeholder="site/hero/video/andhra-artisan.mp4"
                className="flex-1 border border-[#DEC9A7] bg-white px-3 py-2.5"
              />
              <label className="inline-flex items-center gap-1.5 border border-[#C89D58] bg-[#F4EADC] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A1219] hover:bg-[#EBDCC6] cursor-pointer shrink-0">
                {uploadingVideo === "mp4" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="h-3.5 w-3.5" />
                )}
                <span>Upload</span>
                <input
                  type="file"
                  accept="video/mp4"
                  className="hidden"
                  onChange={(e) => handleVideoUpload(e.target.files?.[0] ?? null, "mp4")}
                />
              </label>
            </div>
          </div>

          {/* Video WebM S3 Key / URL + Direct Upload */}
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Artisan Video WebM Optional (S3 Key or URL)
            </label>
            <div className="flex gap-2">
              <input
                value={heroCraft.videoWebmKeyOrUrl}
                onChange={(e) => updateCraft({ videoWebmKeyOrUrl: e.target.value })}
                placeholder="site/hero/video/andhra-artisan.webm"
                className="flex-1 border border-[#DEC9A7] bg-white px-3 py-2.5"
              />
              <label className="inline-flex items-center gap-1.5 border border-[#C89D58] bg-[#F4EADC] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A1219] hover:bg-[#EBDCC6] cursor-pointer shrink-0">
                {uploadingVideo === "webm" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="h-3.5 w-3.5" />
                )}
                <span>Upload</span>
                <input
                  type="file"
                  accept="video/webm"
                  className="hidden"
                  onChange={(e) => handleVideoUpload(e.target.files?.[0] ?? null, "webm")}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Poster Image Fallback (S3 Key or Path)
            </label>
            <input
              value={heroCraft.posterImageKeyOrUrl}
              onChange={(e) => updateCraft({ posterImageKeyOrUrl: e.target.value })}
              placeholder="/images/artisan-poster.jpg"
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Caption Badge Text
            </label>
            <input
              value={heroCraft.videoCaption}
              onChange={(e) => updateCraft({ videoCaption: e.target.value })}
              placeholder="Traditional Handmade Craftsmanship • Andhra Pradesh"
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
        </div>
      </div>

      {/* Announcement & Sections */}
      <div className="border border-[#DEC9A7] bg-[#FAF4EB] p-6 space-y-4">
        <h2 className="font-display text-2xl text-[#4A1219]">Top Announcement &amp; Sections</h2>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Announcement Bar Text
          </label>
          <input
            value={config.announcementText}
            onChange={(e) => setConfig({ ...config, announcementText: e.target.value })}
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Featured Section Title
            </label>
            <input
              value={config.featuredSectionTitle}
              onChange={(e) =>
                setConfig({ ...config, featuredSectionTitle: e.target.value })
              }
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Gallery Heading
            </label>
            <input
              value={config.galleryHeading}
              onChange={(e) => setConfig({ ...config, galleryHeading: e.target.value })}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
        </div>
        <div>
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Featured Section Subtitle
          </label>
          <input
            value={config.featuredSectionSubtitle}
            onChange={(e) =>
              setConfig({ ...config, featuredSectionSubtitle: e.target.value })
            }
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
        {saving ? "Saving..." : "Save Homepage Configuration"}
      </button>
    </form>
  );
}
