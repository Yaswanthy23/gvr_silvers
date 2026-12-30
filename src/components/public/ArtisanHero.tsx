import type { HeroCraftConfig } from "@/lib/types";
import { AnimatedCraftIllustration } from "./AnimatedCraftIllustration";

interface ArtisanHeroProps {
  config?: HeroCraftConfig;
}

/**
 * Compact Full-Bleed Heritage Poster Hero — "The Art of Handmade"
 *
 * Uses the exact wine-burgundy tone (#3A1117) sampled from the custom illustration's
 * edges so the artwork fills edge-to-edge with zero visible sticker seams.
 */
export function ArtisanHero({ config: _config }: ArtisanHeroProps) {
  return (
    <section
      aria-label="The Art of Handmade — GVR Gold and Silver"
      className="w-full bg-[#FAF4EB] border-b border-[#C89D58]/20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-3 pb-4 sm:pt-4 sm:pb-5 lg:pb-6">
        <div className="relative overflow-hidden rounded-2xl border border-[#C89D58]/40 bg-[#3A1117] shadow-[0_18px_46px_-20px_rgba(40,10,14,0.55)]">
          {/* Desktop: sleek wide banner with flush right full-bleed illustration */}
          <div className="relative flex flex-col lg:block lg:h-[390px] xl:h-[420px]">
            {/* Living Illustration — flush edge-to-edge on mobile top & desktop right */}
            <div className="relative w-full lg:absolute lg:inset-0 lg:flex lg:justify-end">
              <AnimatedCraftIllustration />
            </div>

            {/* Subtle Editorial Text Overlay / Compact Title Band */}
            <div className="relative z-10 -mt-5 lg:mt-0 flex items-center lg:h-full px-5 pb-5 pt-1 sm:px-8 sm:pb-6 lg:px-14 lg:py-0">
              <div className="mx-auto lg:mx-0 max-w-md lg:max-w-[46%] flex flex-col items-center lg:items-start text-center lg:text-left">
                <p className="inline-flex items-center gap-2.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.28em] text-[#DFC084]/92">
                  <span className="h-px w-5 sm:w-7 bg-[#C89D58]/80" aria-hidden="true" />
                  <span>Traditional Craftsmanship</span>
                  <span className="lg:hidden h-px w-5 sm:w-7 bg-[#C89D58]/80" aria-hidden="true" />
                </p>

                <h1 className="mt-2 sm:mt-3 font-display text-[32px] sm:text-[40px] lg:text-[50px] xl:text-[56px] font-medium leading-[1.03] tracking-[-0.01em] text-[#FAF4EB] drop-shadow-xs">
                  The Art of{" "}
                  <span className="lg:block font-normal italic text-[#DFC084]">
                    Handmade
                  </span>
                </h1>

                <div className="mt-2.5 sm:mt-3.5 h-px w-12 sm:w-16 bg-gradient-to-r from-[#C89D58] via-[#DFC084]/60 to-transparent" />

                <p className="mt-2.5 sm:mt-3 inline-flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-0.5 text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#DFC084]/85">
                  <span>92% Handmade Gold</span>
                  <span
                    className="h-1 w-1 rotate-45 bg-[#C89D58]"
                    aria-hidden="true"
                  />
                  <span>BIS Hallmarked</span>
                  <span
                    className="h-1 w-1 rotate-45 bg-[#C89D58]"
                    aria-hidden="true"
                  />
                  <span>Pure Silver</span>
                </p>
              </div>
            </div>
          </div>

          {/* Delicate Inset Hairline Border framing the whole seamless poster */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 sm:inset-2.5 rounded-xl border border-[#DFC084]/20 z-20"
          />
        </div>
      </div>
    </section>
  );
}
