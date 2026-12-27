import { IntroSplash } from "@/components/public/IntroSplash";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { safeGetSiteSettings } from "@/lib/db/catalogue.service";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await safeGetSiteSettings();

  return (
    <>
      {/* Pre-paint guard: prevents splash flash for returning visitors in the same browser session */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem("gvr_intro_splash_v1")==="1"||window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("gvr-skip-intro")}}catch(e){}`,
        }}
      />

      {/* Global Full-Screen Opening Splash (overlays header, hero, and footer) */}
      <IntroSplash />

      <div className="flex min-h-screen flex-col bg-[#FAF4EB]">
        <SiteHeader settings={settings} />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} />
      </div>
    </>
  );
}
