import { ArrowRight, Facebook, Instagram, MapPin, Phone, Youtube } from "lucide-react";
import Link from "next/link";
import { GvrLogo } from "@/components/brand/GvrLogo";
import type { SiteSettings } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/utils";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  return (
    <footer className="bg-[#4A1219] text-[#FAF4EB] border-t-2 border-[#C89D58]/60">
      {/* Upper Heritage Band */}
      <div className="border-b border-[#C89D58]/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 flex flex-col items-start">
            <GvrLogo variant="footer" />
          </div>

          <div className="lg:col-span-5">
            <p className="font-display text-xl tracking-[0.12em] uppercase text-[#DFC084]">
              Personal Jewellery Assistance
            </p>
            <p className="text-xs text-[#FAF4EB]/80 mt-1.5 leading-relaxed">
              Have a favourite design or bridal album in mind? Message our showroom team directly on WhatsApp for availability and custom sizing.
            </p>
            <div className="mt-4 flex flex-col sm:flex-row gap-2 max-w-md">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-between border border-[#C89D58]/70 bg-[#360C11] px-4 py-2.5 text-xs tracking-[0.12em] text-[#FAF4EB] hover:border-[#DFC084] transition"
              >
                <span>Start WhatsApp Enquiry</span>
                <span className="inline-flex h-7 w-7 items-center justify-center bg-[#C89D58] text-[#2E1A18]">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 lg:text-right">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#DFC084] mb-3">
              Connect With Us
            </p>
            <div className="flex lg:justify-end items-center gap-3">
              {settings.instagramUrl ? (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="h-9 w-9 rounded-full border border-[#C89D58]/60 flex items-center justify-center text-[#DFC084] hover:bg-[#C89D58] hover:text-[#2E1A18] transition"
                >
                  <Instagram className="h-4 w-4" />
                </a>
              ) : (
                <span className="h-9 w-9 rounded-full border border-[#C89D58]/40 flex items-center justify-center text-[#DFC084]/70">
                  <Instagram className="h-4 w-4" />
                </span>
              )}
              {settings.facebookUrl ? (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="h-9 w-9 rounded-full border border-[#C89D58]/60 flex items-center justify-center text-[#DFC084] hover:bg-[#C89D58] hover:text-[#2E1A18] transition"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              ) : (
                <span className="h-9 w-9 rounded-full border border-[#C89D58]/40 flex items-center justify-center text-[#DFC084]/70">
                  <Facebook className="h-4 w-4" />
                </span>
              )}
              {settings.youtubeUrl ? (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="h-9 w-9 rounded-full border border-[#C89D58]/60 flex items-center justify-center text-[#DFC084] hover:bg-[#C89D58] hover:text-[#2E1A18] transition"
                >
                  <Youtube className="h-4 w-4" />
                </a>
              ) : (
                <span className="h-9 w-9 rounded-full border border-[#C89D58]/40 flex items-center justify-center text-[#DFC084]/70">
                  <Youtube className="h-4 w-4" />
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Lower Columns */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFC084] mb-4">
            Collections
          </h3>
          <ul className="space-y-2.5 text-[#FAF4EB]/80 text-xs">
            <li><Link href="/gold" className="hover:text-[#DFC084] transition">Gold Jewellery</Link></li>
            <li><Link href="/silver" className="hover:text-[#DFC084] transition">Silver Jewellery</Link></li>
            <li><Link href="/collections" className="hover:text-[#DFC084] transition">All Curated Albums</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFC084] mb-4">
            Showroom
          </h3>
          <ul className="space-y-2.5 text-[#FAF4EB]/80 text-xs">
            <li><Link href="/about" className="hover:text-[#DFC084] transition">Our Heritage</Link></li>
            <li><Link href="/contact" className="hover:text-[#DFC084] transition">Visit &amp; Contact</Link></li>
            <li><Link href="/admin" className="hover:text-[#DFC084] transition">Admin Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFC084] mb-4">
            Contact Details
          </h3>
          <div className="space-y-2.5 text-[#FAF4EB]/80 text-xs">
            <p className="flex items-start gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#C89D58] shrink-0 mt-0.5" />
              <span>{settings.address}, {settings.cityState}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#C89D58] shrink-0" />
              <span>{settings.phoneNumber}</span>
            </p>
            <p className="text-[#FAF4EB]/65">{settings.storeHours}</p>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFC084] mb-4">
            About GVR
          </h3>
          <p className="text-xs leading-relaxed text-[#FAF4EB]/75">
            {settings.footerAbout}
          </p>
        </div>
      </div>

      {/* Bottom Legal Strip */}
      <div className="bg-[#360C11] border-t border-[#C89D58]/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#FAF4EB]/60">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p>Showcase Catalogue • Enquire via WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}

