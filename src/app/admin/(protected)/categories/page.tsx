import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { listCategoriesByMetal } from "@/lib/db/categories.repo";
import type { CategoryRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  let categories: CategoryRecord[] = [];
  try {
    const [gold, silver] = await Promise.all([
      listCategoriesByMetal("gold"),
      listCategoriesByMetal("silver"),
    ]);
    categories = [...gold, ...silver];
  } catch {
    categories = [];
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DEC9A7] pb-4">
        <h1 className="font-display text-3xl text-[#4A1219]">Categories</h1>
        <p className="text-xs text-[#6E5A52]">
          Manage dynamic Gold and Silver categories stored in DynamoDB (`gvr-catalogue`).
        </p>
      </div>
      <CategoriesManager initialCategories={categories} />
    </div>
  );
}

