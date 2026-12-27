import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { OrnamentalDivider } from "@/components/public/OrnamentalDivider";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";
import { safeGetSiteSettings } from "@/lib/db/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Showroom",
  description:
    "Visit GVR Gold & Silver showroom or send a direct WhatsApp enquiry for Gold and Silver jewellery collections.",
};

export default async function ContactPage() {
  const settings = await safeGetSiteSettings();

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16">
      <OrnamentalDivider label="Visit Our Showroom" />
      <p className="mt-3 text-center text-sm text-[#6E5A52] max-w-xl mx-auto">
        Reach out directly on WhatsApp or visit us in person to explore our latest hallmarked Gold and pure Silver collections.
      </p>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-[#DEC9A7] bg-[#F4EADC] p-8 space-y-6">
          <div className="flex items-start gap-4">
            <MapPin className="h-5 w-5 text-[#95692B] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#4A1219]">
                Showroom Address
              </h3>
              <p className="mt-1 text-sm text-[#4E3632]">
                {settings.address}, {settings.cityState}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <Phone className="h-5 w-5 text-[#95692B] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#4A1219]">
                Phone &amp; WhatsApp
              </h3>
              <p className="mt-1 text-sm text-[#4E3632]">{settings.phoneNumber}</p>
            </div>
          </div>

          {settings.email && (
            <div className="flex items-start gap-4">
              <Mail className="h-5 w-5 text-[#95692B] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#4A1219]">
                  Email
                </h3>
                <p className="mt-1 text-sm text-[#4E3632]">{settings.email}</p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-4">
            <Clock className="h-5 w-5 text-[#95692B] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#4A1219]">
                Hours
              </h3>
              <p className="mt-1 text-sm text-[#4E3632]">{settings.storeHours}</p>
            </div>
          </div>
        </div>

        <div className="pattern-maroon-subtle border border-[#C89D58]/60 p-8 text-[#FAF4EB] flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#DFC084] font-semibold">
              Direct Concierge
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium">
              Enquire on WhatsApp
            </h2>
            <p className="mt-3 text-sm text-[#FAF4EB]/80 leading-relaxed">
              Send us a screenshot, design code, or album link to check availability, approximate weight, and customisation options.
            </p>
          </div>
          <div className="mt-8">
            <WhatsAppButton
              phone={settings.whatsappNumber}
              message={settings.whatsappDefaultMessage}
              label="Open WhatsApp Chat"
              variant="gold"
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

