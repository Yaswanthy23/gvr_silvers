"use client";

import {
  FolderKanban,
  Gem,
  Home,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GvrLogo } from "@/components/brand/GvrLogo";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/categories", label: "Categories", icon: FolderKanban },
  { href: "/admin/albums", label: "Albums & Upload", icon: Gem },
  { href: "/admin/designs", label: "All Designs", icon: Sparkles },
  { href: "/admin/homepage", label: "Homepage", icon: Home },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-[#4A1219] text-[#FAF4EB] border-b lg:border-b-0 lg:border-r border-[#C89D58]/30 flex flex-col">
      <div className="p-5 border-b border-[#C89D58]/25">
        <Link href="/admin">
          <GvrLogo variant="header" />
        </Link>
        <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-[#DFC084]/80">
          Admin Dashboard
        </p>
      </div>

      <nav className="flex-1 p-3 flex lg:flex-col gap-1 overflow-x-auto">
        {ADMIN_LINKS.map((link) => {
          const Icon = link.icon;
          const active = link.exact
            ? pathname === link.href
            : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] font-medium whitespace-nowrap transition",
                active
                  ? "bg-[#C89D58] text-[#2E1A18] font-semibold"
                  : "text-[#FAF4EB]/85 hover:bg-[#5F1A22] hover:text-[#DFC084]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#C89D58]/25 space-y-2.5">
        <p className="text-[11px] text-[#DFC084]/90 truncate" title={email}>
          {email}
        </p>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="flex-1 inline-flex items-center justify-center gap-1.5 border border-[#C89D58]/50 px-3 py-2 text-[10px] uppercase tracking-[0.14em] hover:bg-[#5F1A22] transition"
          >
            <ExternalLink className="h-3 w-3" />
            Live Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 bg-[#360C11] border border-[#C89D58]/30 px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#DFC084] hover:bg-[#24070A] cursor-pointer transition"
          >
            <LogOut className="h-3 w-3" />
            Exit
          </button>
        </div>
      </div>
    </aside>
  );
}

