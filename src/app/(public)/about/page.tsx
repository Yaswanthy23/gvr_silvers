import type { Metadata } from "next";
import Link from "next/link";
import { GvrLogo } from "@/components/brand/GvrLogo";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";
import { safeGetSiteSettings } from "@/lib/db/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Our Heritage",
  description:
    "Discover the story, purity standards, and artisan craftsmanship behind GVR Gold & Silver.",
};

export default async function AboutPage() {
  const settings = await safeGetSiteSettings();

  return (
    <div>
      <section className="bg-[#4A1219] text-[#FAF4EB] py-16 sm:py-20 border-b border-[#C89D58]/40 text-center px-4">
        <div className="flex justify-center mb-6">
          <GvrLogo variant="card" />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-medium">
          {settings.brandName}
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-sm text-[#DFC084] tracking-[0.06em]">
          {settings.tagline}
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-16 space-y-10">
        <OrnamentalDivider label="Our Story" />
        <p className="text-base leading-relaxed text-[#4E3632] text-center">
          {settings.footerAbout}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
          {[
            {
              title: "Purity First",
              body: "Trusted hallmark transparency across every gold ornament and sterling silver piece.",
            },
            {
              title: "Timeless Design",
              body: "Curated bridal harams, temple necklaces, jhumkas, and sacred silver creations.",
            },
            {
              title: "Personal Service",
              body: "Direct showroom guidance via WhatsApp so you can enquire, share, and shortlist effortlessly.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="border border-[#DEC9A7] bg-[#F4EADC] p-6 text-center"
            >
              <h3 className="font-display text-2xl text-[#4A1219]">{card.title}</h3>
              <p className="mt-2 text-xs text-[#6E5A52] leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>

        <div className="text-center pt-6 flex flex-wrap justify-center gap-4">
          <WhatsAppButton
            phone={settings.whatsappNumber}
            message={settings.whatsappDefaultMessage}
            label="Connect on WhatsApp"
          />
          <Link
            href="/collections"
            className="inline-flex items-center border border-[#4A1219] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#4A1219] hover:bg-[#4A1219] hover:text-[#FAF4EB] transition"
          >
            Browse Collections
          </Link>
        </div>
      </section>
    </div>
  );
}

