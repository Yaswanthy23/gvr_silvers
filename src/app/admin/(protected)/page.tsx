import { ArrowRight, FolderKanban, Gem, Home, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { listAlbumsByMetal } from "@/lib/db/albums.repo";
import { listCategoriesByMetal } from "@/lib/db/categories.repo";
import { listDesignsByMetal } from "@/lib/db/designs.repo";
import { getAwsRegion, getDynamoTableName } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  let counts = {
    goldCategories: 0,
    silverCategories: 0,
    goldAlbums: 0,
    silverAlbums: 0,
    designs: 0,
  };
  let dbConnected = true;

  try {
    const [gCats, sCats, gAlbums, sAlbums, gDesigns, sDesigns] = await Promise.all([
      listCategoriesByMetal("gold"),
      listCategoriesByMetal("silver"),
      listAlbumsByMetal("gold"),
      listAlbumsByMetal("silver"),
      listDesignsByMetal("gold", { limit: 500 }),
      listDesignsByMetal("silver", { limit: 500 }),
    ]);
    counts = {
      goldCategories: gCats.length,
      silverCategories: sCats.length,
      goldAlbums: gAlbums.length,
      silverAlbums: sAlbums.length,
      designs: gDesigns.length + sDesigns.length,
    };
  } catch {
    dbConnected = false;
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DEC9A7] pb-5">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#95692B] font-semibold">
          GVR Gold &amp; Silver
        </p>
        <h1 className="mt-1 font-display text-4xl text-[#4A1219] font-medium">
          Catalogue Dashboard
        </h1>
        <p className="mt-1 text-xs text-[#6E5A52]">
          Table: <code className="font-mono text-[#4A1219]">{getDynamoTableName()}</code> • Region:{" "}
          <code className="font-mono text-[#4A1219]">{getAwsRegion()}</code>
        </p>
      </div>

      {!dbConnected && (
        <div className="border border-amber-400 bg-amber-50 px-5 py-4 text-xs text-amber-950">
          DynamoDB table <code className="font-mono">{getDynamoTableName()}</code> is not yet reachable in this environment. Attach the Amplify compute IAM role or configure AWS credentials and run{" "}
          <code className="font-mono">npm run db:create-table</code> &amp;{" "}
          <code className="font-mono">npm run db:seed</code>.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Gold / Silver Categories",
            value: `${counts.goldCategories} / ${counts.silverCategories}`,
          },
          { label: "Gold Albums", value: String(counts.goldAlbums) },
          { label: "Silver Albums", value: String(counts.silverAlbums) },
          { label: "Total Designs", value: String(counts.designs) },
        ].map((stat) => (
          <div key={stat.label} className="border border-[#DEC9A7] bg-[#FAF4EB] p-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#7A5326] font-semibold">
              {stat.label}
            </p>
            <p className="mt-2 font-display text-4xl text-[#4A1219]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            href: "/admin/categories",
            title: "Manage Categories",
            desc: "Add dynamic Gold and Silver categories such as Bridal Harams, Temple Sets, Jhumkas, and Anklets.",
            icon: FolderKanban,
          },
          {
            href: "/admin/albums",
            title: "Albums & 50-Image Bulk Upload",
            desc: "Create jewellery albums and upload up to 50 images directly to S3 with WebP thumbnails.",
            icon: Gem,
          },
          {
            href: "/admin/designs",
            title: "Browse & Feature Designs",
            desc: "Feature signature designs on the homepage or clean up individual design assets.",
            icon: Sparkles,
          },
          {
            href: "/admin/homepage",
            title: "Homepage Editor",
            desc: "Update announcement text, hero carousel slides, headlines, and featured section copy.",
            icon: Home,
          },
          {
            href: "/admin/settings",
            title: "Website & WhatsApp Settings",
            desc: "Configure official WhatsApp number, showroom address, store hours, and social links.",
            icon: Settings,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group border border-[#DEC9A7] bg-[#FAF4EB] p-6 hover:border-[#C89D58] transition flex items-start gap-4"
            >
              <div className="h-11 w-11 shrink-0 bg-[#4A1219] text-[#DFC084] flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h2 className="font-display text-2xl text-[#4A1219] flex items-center justify-between">
                  {card.title}
                  <ArrowRight className="h-4 w-4 text-[#95692B] transition-transform group-hover:translate-x-1" />
                </h2>
                <p className="mt-1 text-xs text-[#6E5A52] leading-relaxed">{card.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

