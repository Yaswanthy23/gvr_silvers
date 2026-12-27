"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { CategoryRecord, MetalType } from "@/lib/types";

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: CategoryRecord[];
}) {
  const [categories, setCategories] = useState<CategoryRecord[]>(initialCategories);
  const [metal, setMetal] = useState<MetalType>("gold");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("100");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const data = await res.json();
      setCategories(data.categories ?? []);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metal,
          name,
          description,
          sortOrder: Number(sortOrder) || 100,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create category.");
      setName("");
      setDescription("");
      setFeedback(`Created "${data.category.name}" under ${metal.toUpperCase()}.`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create category.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(cat: CategoryRecord) {
    if (!confirm(`Delete category "${cat.name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${cat.id}?metal=${cat.metal}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refresh();
    }
  }

  async function toggleActive(cat: CategoryRecord) {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ metal: cat.metal, isActive: !cat.isActive }),
    });
    if (res.ok) await refresh();
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="border border-[#DEC9A7] bg-[#FAF4EB] p-6 space-y-4"
      >
        <h2 className="font-display text-2xl text-[#4A1219]">Add New Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Metal
            </label>
            <select
              value={metal}
              onChange={(e) => setMetal(e.target.value as MetalType)}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            >
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Category Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Bridal Harams, Temple Necklaces, Anklets"
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
              Sort Order
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
            />
          </div>
        </div>
        <div className="text-xs">
          <label className="block uppercase tracking-[0.14em] font-semibold text-[#4A1219] mb-1">
            Description (optional)
          </label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short editorial description shown on the category page"
            className="w-full border border-[#DEC9A7] bg-white px-3 py-2.5"
          />
        </div>

        {error && <p className="text-xs text-red-700">{error}</p>}
        {feedback && <p className="text-xs text-emerald-800">{feedback}</p>}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 bg-[#4A1219] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF4EB] hover:bg-[#360C11] disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {loading ? "Saving..." : "Create Category"}
        </button>
      </form>

      {/* Listing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {(["gold", "silver"] as MetalType[]).map((group) => {
          const rows = categories.filter((c) => c.metal === group);
          return (
            <div key={group} className="border border-[#DEC9A7] bg-[#FAF4EB]">
              <div className="bg-[#4A1219] px-5 py-3 flex items-center justify-between text-[#FAF4EB]">
                <h3 className="font-display text-xl uppercase tracking-[0.12em]">
                  {group} Categories
                </h3>
                <span className="text-xs text-[#DFC084]">{rows.length}</span>
              </div>
              <div className="divide-y divide-[#DEC9A7]/70">
                {rows.length === 0 ? (
                  <p className="p-5 text-xs text-[#6E5A52]">
                    No {group} categories yet.
                  </p>
                ) : (
                  rows.map((cat) => (
                    <div
                      key={cat.id}
                      className="p-4 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#4A1219] text-sm">
                          {cat.name}
                        </p>
                        <p className="text-[11px] text-[#6E5A52]">
                          /{cat.metal}/{cat.slug} • {cat.albumCount} albums
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleActive(cat)}
                          className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-semibold cursor-pointer ${
                            cat.isActive
                              ? "bg-emerald-100 text-emerald-900"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {cat.isActive ? "Active" : "Hidden"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          aria-label="Delete category"
                          className="p-1.5 text-[#9A857B] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

