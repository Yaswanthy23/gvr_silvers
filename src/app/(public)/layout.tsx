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
      {/* Pre-paint guard: hides homepage before first paint on fresh session visits and skips splash for returning/reduced-motion visitors */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem("gvr_intro_splash_v1")==="1"||window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("gvr-skip-intro")}else{document.documentElement.classList.add("gvr-intro-active")}}catch(e){}`,
        }}
      />

      {/* Global Full-Screen Opening Loader (overlays header, hero, and footer) */}
      <IntroSplash />

      <div id="gvr-app-shell" className="flex min-h-screen flex-col bg-[#FAF4EB]">
        <SiteHeader settings={settings} />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} />
      </div>
    </>
  );
}
