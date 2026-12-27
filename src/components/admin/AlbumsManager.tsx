"use client";

import { ArrowRight, Plus, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { AlbumRecord, CategoryRecord, MetalType } from "@/lib/types";

export function AlbumsManager({
  initialAlbums,
  categories,
}: {
  initialAlbums: AlbumRecord[];
  categories: CategoryRecord[];
}) {
  const [albums, setAlbums] = useState<AlbumRecord[]>(initialAlbums);
  const [metal, setMetal] = useState<MetalType>("gold");
  const metalCategories = categories.filter((c) => c.metal === metal);
  const [categoryId, setCategoryId] = useState(metalCategories[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleMetalChange(next: MetalType) {
    setMetal(next);
    const first = categories.find((c) => c.metal === next);
    setCategoryId(first?.id ?? "");
  }

  async function refresh() {
    const res = await fetch("/api/admin/albums");
    if (res.ok) {
      const data = await res.json();
      setAlbums(data.albums ?? []);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metal,
          categoryId,
          title,
          description,
          status: "published",
          isFeatured,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create album.");
      setTitle("");
      setDescription("");
      setIsFeatured(false);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create album.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleFeatured(album: AlbumRecord) {
    const res = await fetch(`/api/admin/albums/${album.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !album.isFeatured }),
    });
    if (res.ok) await refresh();
  }

  async function handleDelete(album: AlbumRecord) {
    if (!confirm(`Delete album "${album.title}"?`)) return;
    const res = await fetch(`/api/admin/albums/${album.id}`, { method: "DELETE" });
    if (res.ok) await refresh();
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="border border-[#DEC9A7] bg-[#FAF4EB] p-6 space-y-4"
      >
        <h2 className="font-display text-2xl text-[#4A1219]">Create Jewellery Album</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Metal
            </label>
            <select
              value={metal}
              onChange={(e) => handleMetalChange(e.target.value as MetalType)}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            >
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
            </select>
          </div>
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Category
            </label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            >
              <option value="">Select category...</option>
              {metalCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Album Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Bridal Temple Harams 2026"
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
        </div>
        <div className="text-xs">
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Description
          </label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional collection notes shown on the album page & Open Graph previews"
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#4E3632] cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="accent-[#4A1219] h-4 w-4"
          />
          <span>Feature this album on the homepage</span>
        </label>

        {error && <p className="text-xs text-red-700">{error}</p>}

        <div>
          <button
            type="submit"
            disabled={loading || !categoryId}
            className="inline-flex items-center gap-2 bg-[#4A1219] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF4EB] hover:bg-[#360C11] disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {loading ? "Creating..." : "Create Album"}
          </button>
          {categories.length === 0 && (
            <p className="mt-2 text-xs text-[#7A5326]">
              Create at least one Gold or Silver category first in the Categories tab.
            </p>
          )}
        </div>
      </form>

      {/* Albums Table */}
      <div className="border border-[#DEC9A7] bg-[#FAF4EB] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#4A1219] text-[#DFC084] uppercase tracking-[0.14em] text-[10px]">
            <tr>
              <th className="px-4 py-3">Album</th>
              <th className="px-4 py-3">Metal</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Designs</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DEC9A7]/70">
            {albums.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#6E5A52]">
                  No albums created yet.
                </td>
              </tr>
            ) : (
              albums.map((album) => (
                <tr key={album.id} className="hover:bg-[#F4EADC]/60">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#4A1219]">{album.title}</p>
                    <p className="text-[11px] text-[#6E5A52]">/albums/{album.slug}</p>
                  </td>
                  <td className="px-4 py-3.5 uppercase">{album.metal}</td>
                  <td className="px-4 py-3.5">{album.categoryName || "—"}</td>
                  <td className="px-4 py-3.5 font-semibold">{album.designCount}</td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(album)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] uppercase tracking-[0.12em] cursor-pointer ${
                        album.isFeatured
                          ? "bg-[#C89D58] text-[#2E1A18] font-semibold"
                          : "border border-[#DEC9A7] text-[#6E5A52]"
                      }`}
                    >
                      <Star className="h-3 w-3" />
                      {album.isFeatured ? "Yes" : "No"}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <Link
                      href={`/admin/albums/${album.id}`}
                      className="inline-flex items-center gap-1 bg-[#4A1219] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF4EB] hover:bg-[#360C11]"
                    >
                      Manage &amp; Upload
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(album)}
                      aria-label="Delete album"
                      className="inline-flex items-center p-1.5 text-[#9A857B] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

