import { DesignsManager } from "@/components/admin/DesignsManager";
import { listDesignsByMetal } from "@/lib/db/designs.repo";
import type { DesignSummaryRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminDesignsPage() {
  let designs: DesignSummaryRecord[] = [];
  try {
    const [gold, silver] = await Promise.all([
      listDesignsByMetal("gold", { limit: 120 }),
      listDesignsByMetal("silver", { limit: 120 }),
    ]);
    designs = [...gold, ...silver];
  } catch {
    designs = [];
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DEC9A7] pb-4">
        <h1 className="font-display text-3xl text-[#4A1219]">All Jewellery Designs</h1>
        <p className="text-xs text-[#6E5A52]">
          Star designs to showcase them in the homepage &ldquo;Signature Creations&rdquo; band.
        </p>
      </div>
      <DesignsManager initialDesigns={designs} />
    </div>
  );
}

