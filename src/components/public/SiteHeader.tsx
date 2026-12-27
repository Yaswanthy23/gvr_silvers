"use client";

import { Menu, MessageCircle, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { GvrLogo } from "@/components/brand/GvrLogo";
import type { SiteSettings } from "@/lib/types";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/gold", label: "Gold" },
  { href: "/silver", label: "Silver" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  settings,
}: {
  settings: SiteSettings;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  return (
    <header className="sticky top-0 z-40 w-full shadow-md">
      {/* Main Royal Maroon Navigation Bar (#4A1219) */}
      <div className="bg-[#4A1219] border-b border-[#C89D58]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="focus:outline-none">
            <GvrLogo variant="header" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 lg:gap-9">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative text-[12px] font-medium uppercase tracking-[0.18em] py-1 transition",
                    active
                      ? "text-[#DFC084]"
                      : "text-[#FAF4EB]/90 hover:text-[#DFC084]"
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C89D58]" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 border border-[#C89D58]/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DFC084] hover:bg-[#C89D58] hover:text-[#2E1A18] transition"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Enquire</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="md:hidden inline-flex items-center justify-center h-10 w-10 text-[#FAF4EB] border border-[#C89D58]/40 hover:bg-[#5F1A22] transition"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#360C11] border-b border-[#C89D58]/40">
          <nav className="px-4 py-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "px-3 py-3 text-xs uppercase tracking-[0.18em] font-medium border-b border-[#C89D58]/15",
                    active ? "text-[#DFC084]" : "text-[#FAF4EB]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center justify-center gap-2 bg-[#C89D58] px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#2E1A18]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Enquiry
            </a>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-2 px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-[#DFC084]/80 flex items-center gap-1.5"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

