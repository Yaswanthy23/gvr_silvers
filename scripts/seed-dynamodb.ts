import { createCategory, listCategoriesByMetal } from "../src/lib/db/categories.repo";
import { DEFAULT_HOMEPAGE_CONFIG, DEFAULT_SITE_SETTINGS } from "../src/lib/db/defaults";
import { saveHomepageConfig, saveSiteSettings } from "../src/lib/db/settings.repo";

async function main() {
  console.log("Seeding GVR Gold & Silver single-table DynamoDB catalogue...");

  await saveSiteSettings({
    brandName: DEFAULT_SITE_SETTINGS.brandName,
    tagline: DEFAULT_SITE_SETTINGS.tagline,
    whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
    whatsappDefaultMessage: DEFAULT_SITE_SETTINGS.whatsappDefaultMessage,
    phoneNumber: DEFAULT_SITE_SETTINGS.phoneNumber,
    email: DEFAULT_SITE_SETTINGS.email,
    address: DEFAULT_SITE_SETTINGS.address,
    cityState: DEFAULT_SITE_SETTINGS.cityState,
    storeHours: DEFAULT_SITE_SETTINGS.storeHours,
    instagramHandle: DEFAULT_SITE_SETTINGS.instagramHandle,
    instagramUrl: DEFAULT_SITE_SETTINGS.instagramUrl,
    facebookUrl: DEFAULT_SITE_SETTINGS.facebookUrl,
    youtubeUrl: DEFAULT_SITE_SETTINGS.youtubeUrl,
    footerAbout: DEFAULT_SITE_SETTINGS.footerAbout,
    seoTitle: DEFAULT_SITE_SETTINGS.seoTitle,
    seoDescription: DEFAULT_SITE_SETTINGS.seoDescription,
  });

  await saveHomepageConfig({
    announcementText: DEFAULT_HOMEPAGE_CONFIG.announcementText,
    heroSlides: DEFAULT_HOMEPAGE_CONFIG.heroSlides,
    featuredSectionTitle: DEFAULT_HOMEPAGE_CONFIG.featuredSectionTitle,
    featuredSectionSubtitle: DEFAULT_HOMEPAGE_CONFIG.featuredSectionSubtitle,
    goldBannerTitle: DEFAULT_HOMEPAGE_CONFIG.goldBannerTitle,
    goldBannerSubtitle: DEFAULT_HOMEPAGE_CONFIG.goldBannerSubtitle,
    goldBannerImage: DEFAULT_HOMEPAGE_CONFIG.goldBannerImage,
    silverBannerTitle: DEFAULT_HOMEPAGE_CONFIG.silverBannerTitle,
    silverBannerSubtitle: DEFAULT_HOMEPAGE_CONFIG.silverBannerSubtitle,
    silverBannerImage: DEFAULT_HOMEPAGE_CONFIG.silverBannerImage,
    galleryHeading: DEFAULT_HOMEPAGE_CONFIG.galleryHeading,
    gallerySubheading: DEFAULT_HOMEPAGE_CONFIG.gallerySubheading,
    trustPillars: DEFAULT_HOMEPAGE_CONFIG.trustPillars,
  });

  const existingGold = await listCategoriesByMetal("gold");
  if (existingGold.length === 0) {
    for (const [idx, cat] of [
      { name: "Bridal Harams", description: "Heirloom 22K long bridal necklaces crafted for grand occasions." },
      { name: "Temple Necklaces", description: "Sacred motif antique gold necklaces finished with rich detail." },
      { name: "Jhumkas & Earrings", description: "Traditional bell jhumkas, studs, and chandelier drops." },
      { name: "Bangles & Kadas", description: "Hand-carved gold bangles and ceremonial bridal kadas." },
    ].entries()) {
      await createCategory({
        metal: "gold",
        name: cat.name,
        description: cat.description,
        sortOrder: (idx + 1) * 10,
        isActive: true,
        isFeatured: true,
      });
    }
  }

  const existingSilver = await listCategoriesByMetal("silver");
  if (existingSilver.length === 0) {
    for (const [idx, cat] of [
      { name: "Antique Silver Sets", description: "Oxidised sterling necklaces and statement earrings." },
      { name: "Anklets & Payals", description: "Classic ghungroo anklets and contemporary everyday payals." },
      { name: "Silver Bangles", description: "Refined carved sterling cuffs and daily-wear bangles." },
      { name: "Pooja & Gift Articles", description: "Sacred lamps, idols, and silver gifting keepsakes." },
    ].entries()) {
      await createCategory({
        metal: "silver",
        name: cat.name,
        description: cat.description,
        sortOrder: (idx + 1) * 10,
        isActive: true,
        isFeatured: true,
      });
    }
  }

  console.log("Seed complete.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

