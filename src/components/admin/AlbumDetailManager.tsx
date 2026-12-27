"use client";

import { ArrowLeft, ExternalLink, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { resolveMediaUrl } from "@/lib/media";
import type { AlbumRecord, DesignSummaryRecord } from "@/lib/types";
import { BulkUploader } from "./BulkUploader";

export function AlbumDetailManager({
  initialAlbum,
  initialDesigns,
}: {
  initialAlbum: AlbumRecord;
  initialDesigns: DesignSummaryRecord[];
}) {
  const [album, setAlbum] = useState(initialAlbum);
  const [designs, setDesigns] = useState(initialDesigns);

  async function refresh() {
    const res = await fetch(`/api/admin/albums/${album.id}`);
    if (res.ok) {
      const data = await res.json();
      if (data.album) setAlbum(data.album);
      if (Array.isArray(data.designs)) setDesigns(data.designs);
    }
  }

  async function toggleFeatured(design: DesignSummaryRecord) {
    const res = await fetch(`/api/admin/designs/${design.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !design.isFeatured }),
    });
    if (res.ok) await refresh();
  }

  async function handleDelete(design: DesignSummaryRecord) {
    if (!confirm(`Delete design "${design.title}" and its S3 images?`)) return;
    const res = await fetch(`/api/admin/designs/${design.id}`, { method: "DELETE" });
    if (res.ok) await refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DEC9A7] pb-5">
        <div>
          <Link
            href="/admin/albums"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#7A5326] hover:text-[#4A1219] mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Albums
          </Link>
          <h1 className="font-display text-3xl text-[#4A1219]">{album.title}</h1>
          <p className="text-xs text-[#6E5A52] uppercase tracking-[0.14em] mt-1">
            {album.metal} • {album.categoryName} • {designs.length} Designs
          </p>
        </div>
        <Link
          href={`/albums/${album.slug}`}
          target="_blank"
          className="inline-flex items-center gap-2 border border-[#4A1219] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#4A1219] hover:bg-[#4A1219] hover:text-[#FAF4EB] transition self-start"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Public Album
        </Link>
      </div>

      {/* Bulk Uploader (Max 50 images direct-to-S3) */}
      <BulkUploader
        albumId={album.id}
        metal={album.metal}
        existingDesigns={designs}
        onCommitted={refresh}
      />

      {/* Album Designs Grid */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl text-[#4A1219]">
          Designs in This Album ({designs.length})
        </h2>
        {designs.length === 0 ? (
          <div className="border border-[#DEC9A7] bg-[#FAF4EB] p-10 text-center text-xs text-[#6E5A52]">
            Upload your first batch of images above to populate this album.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {designs.map((design) => (
              <div
                key={design.id}
                className="border border-[#DEC9A7] bg-[#FAF4EB] flex flex-col overflow-hidden"
              >
                <div className="aspect-[4/5] bg-[#360C11] relative">
                  <img
                    src={resolveMediaUrl(design.primaryThumbKey || design.primaryImageKey)}
                    alt={design.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2 left-2 bg-[#360C11]/85 px-2 py-0.5 text-[10px] text-[#DFC084]">
                    {design.imageCount} img
                  </span>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold text-[#4A1219] line-clamp-1">
                      {design.title}
                    </p>
                    <p className="text-[10px] text-[#7A5326]">{design.designCode}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#DEC9A7]/70">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(design)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] uppercase cursor-pointer ${
                        design.isFeatured
                          ? "bg-[#C89D58] text-[#2E1A18] font-semibold"
                          : "border border-[#DEC9A7] text-[#6E5A52]"
                      }`}
                    >
                      <Star className="h-3 w-3" />
                      {design.isFeatured ? "Featured" : "Feature"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(design)}
                      aria-label="Delete design"
                      className="p-1 text-[#9A857B] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

