"use client";

import { Menu, MessageCircle, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 w-full pointer-events-none px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4">
      {/* Tap-outside backdrop (fades softly; never pushes page content) */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={cn(
          "md:hidden fixed inset-0 z-0 bg-[#1B0609]/30 backdrop-blur-[2px] transition-all duration-200 ease-out",
          mobileOpen
            ? "opacity-100 visible pointer-events-auto"
            : "opacity-0 invisible pointer-events-none"
        )}
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Floating Royal Maroon Bar */}
        <div
          className={cn(
            "pointer-events-auto relative flex h-14 sm:h-16 items-center justify-between gap-4 rounded-2xl border px-3 sm:px-5 lg:px-6 transition-all duration-300",
            scrolled
              ? "border-[#C89D58]/40 bg-[#360C11]/94 backdrop-blur-md shadow-[0_14px_34px_-12px_rgba(24,5,8,0.58)]"
              : "border-[#C89D58]/30 bg-[#431118]/98 backdrop-blur-sm shadow-[0_10px_28px_-14px_rgba(40,10,14,0.45)]"
          )}
        >
          {/* Official GVR Logo */}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 sm:gap-3 shrink-0 rounded-lg focus:outline-none focus-visible:ring-1 focus-visible:ring-[#DFC084]/70"
          >
            <span className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-lg border border-[#C89D58]/55 bg-[#FAF4EB] shadow-xs">
              <img
                src="/images/gvr-logo.jpg"
                alt="GVR Gold & Silver Official Logo"
                className="h-full w-full object-cover"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[15px] sm:text-[17px] font-semibold uppercase tracking-[0.16em] text-[#FAF4EB]">
                GVR
              </span>
              <span className="mt-0.5 text-[8.5px] sm:text-[9px] uppercase tracking-[0.26em] text-[#DFC084]/90">
                Gold &amp; Silver
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 lg:gap-8"
          >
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
                    "relative py-1.5 text-[11.5px] font-medium uppercase tracking-[0.15em] transition-colors duration-200",
                    active
                      ? "text-[#DFC084]"
                      : "text-[#FAF4EB]/82 hover:text-[#DFC084]"
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-0.5 h-[1.5px] rounded-full bg-[#C89D58] transition-all duration-200",
                      active ? "w-5 opacity-100" : "w-0 opacity-0"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/admin/login"
              className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFC084]/45 bg-[#FAF4EB]/[0.05] px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#DFC084] hover:bg-[#C89D58] hover:border-[#C89D58] hover:text-[#240B0D] transition-colors duration-200"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Admin Login</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="gvr-mobile-nav"
              className="md:hidden relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFC084]/30 bg-[#FAF4EB]/[0.04] text-[#FAF4EB] hover:bg-[#5F1A22] hover:border-[#DFC084]/55 transition-colors cursor-pointer"
            >
              <Menu
                strokeWidth={1.75}
                className={cn(
                  "h-[18px] w-[18px] transition-all duration-200 ease-out",
                  mobileOpen
                    ? "opacity-0 rotate-90 scale-75"
                    : "opacity-100 rotate-0 scale-100"
                )}
              />
              <X
                strokeWidth={1.75}
                className={cn(
                  "absolute h-[18px] w-[18px] transition-all duration-200 ease-out",
                  mobileOpen
                    ? "opacity-100 rotate-0 scale-100"
                    : "opacity-0 -rotate-90 scale-75"
                )}
              />
            </button>
          </div>
        </div>

        {/* Floating Mobile Dropdown — positioned absolutely so it NEVER pushes the hero down */}
        <div
          id="gvr-mobile-nav"
          aria-hidden={!mobileOpen}
          className={cn(
            "md:hidden absolute right-0 top-full mt-2.5 w-[min(17.5rem,calc(100vw-2rem))] origin-top-right overflow-hidden rounded-2xl border border-[#C89D58]/45 bg-[#FAF4EB]/96 backdrop-blur-md shadow-[0_22px_50px_-14px_rgba(28,6,10,0.52)] transition-all duration-[250ms] ease-out motion-reduce:transition-none",
            mobileOpen
              ? "visible pointer-events-auto opacity-100 translate-y-0 scale-100"
              : "invisible pointer-events-none opacity-0 -translate-y-2 scale-[0.97]"
          )}
        >
          <nav aria-label="Mobile navigation" className="p-2.5 flex flex-col">
            {NAV_ITEMS.map((item, idx) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    transitionDelay: mobileOpen ? `${idx * 28}ms` : "0ms",
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[11.5px] uppercase tracking-[0.16em] font-medium transition-all duration-[250ms] ease-out motion-reduce:transition-none",
                    mobileOpen
                      ? "opacity-100 translate-x-0"
                      : "opacity-0 -translate-x-1.5",
                    active
                      ? "bg-[#4A1219]/[0.07] text-[#4A1219] font-semibold"
                      : "text-[#3B211E]/90 hover:bg-[#4A1219]/[0.05] hover:text-[#4A1219]"
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rotate-45 bg-[#B2843E]"
                    />
                  )}
                </Link>
              );
            })}

            <div className="my-2 mx-2 h-px bg-[#C89D58]/30" />

            <div
              style={{
                transitionDelay: mobileOpen ? `${NAV_ITEMS.length * 28}ms` : "0ms",
              }}
              className={cn(
                "flex flex-col gap-1.5 px-1 pb-0.5 transition-all duration-[250ms] ease-out motion-reduce:transition-none",
                mobileOpen
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-1.5"
              )}
            >
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A1219] px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#FAF4EB] hover:bg-[#360C11] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#DFC084]" />
                <span>WhatsApp Enquiry</span>
              </a>

              <Link
                href="/admin/login"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C89D58]/50 bg-[#F4EADC]/70 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#4A1219] hover:border-[#95692B] hover:bg-[#EBDCC6]/70 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#95692B]" />
                <span>Admin Login</span>
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
