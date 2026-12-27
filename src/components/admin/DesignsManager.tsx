"use client";

import { ExternalLink, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { resolveMediaUrl } from "@/lib/media";
import type { DesignSummaryRecord } from "@/lib/types";

export function DesignsManager({
  initialDesigns,
}: {
  initialDesigns: DesignSummaryRecord[];
}) {
  const [designs, setDesigns] = useState(initialDesigns);
  const [filterMetal, setFilterMetal] = useState<"all" | "gold" | "silver">("all");

  const visible = designs.filter(
    (d) => filterMetal === "all" || d.metal === filterMetal
  );

  async function refresh() {
    const res = await fetch("/api/admin/designs");
    if (res.ok) {
      const data = await res.json();
      setDesigns(data.designs ?? []);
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
    if (!confirm(`Delete "${design.title}"?`)) return;
    const res = await fetch(`/api/admin/designs/${design.id}`, { method: "DELETE" });
    if (res.ok) await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "gold", "silver"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setFilterMetal(m)}
            className={`px-4 py-2 text-xs uppercase tracking-[0.16em] font-semibold border cursor-pointer ${
              filterMetal === m
                ? "bg-[#4A1219] text-[#FAF4EB] border-[#4A1219]"
                : "border-[#DEC9A7] text-[#4A1219]"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="border border-[#DEC9A7] bg-[#FAF4EB] p-10 text-center text-xs text-[#6E5A52]">
          No designs found. Open an album to bulk upload designs directly to S3.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {visible.map((design) => (
            <div
              key={design.id}
              className="border border-[#DEC9A7] bg-[#FAF4EB] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/5] bg-[#360C11]">
                <img
                  src={resolveMediaUrl(design.primaryThumbKey || design.primaryImageKey)}
                  alt={design.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3 text-xs space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="font-semibold text-[#4A1219] line-clamp-1">{design.title}</p>
                  <p className="text-[10px] text-[#7A5326] uppercase">
                    {design.metal} • {design.designCode}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#DEC9A7]/70">
                  <button
                    type="button"
                    onClick={() => toggleFeatured(design)}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] cursor-pointer ${
                      design.isFeatured
                        ? "bg-[#C89D58] text-[#2E1A18] font-semibold"
                        : "border border-[#DEC9A7] text-[#6E5A52]"
                    }`}
                  >
                    <Star className="h-3 w-3" />
                  </button>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/designs/${design.slug}`}
                      target="_blank"
                      className="p-1 text-[#4A1219] hover:text-[#95692B]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(design)}
                      className="p-1 text-[#9A857B] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

