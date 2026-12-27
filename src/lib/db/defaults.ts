import type { HomepageConfig, SiteSettings } from "../types";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: "GVR Gold & Silver",
  tagline: "Timeless Heritage Craftsmanship in Hallmarked Gold & Pure Silver",
  whatsappNumber: "",
  whatsappDefaultMessage:
    "Namaste GVR Gold & Silver, I would like to enquire about your jewellery collection.",
  phoneNumber: "+91 98765 43210",
  email: "info@gvrgoldandsilver.com",
  address: "Main Showroom Road, Heritage Bazaar",
  cityState: "India",
  storeHours: "Mon – Sun: 10:30 AM – 8:30 PM",
  instagramHandle: "@gvrgoldandsilver",
  instagramUrl: "",
  facebookUrl: "",
  youtubeUrl: "",
  footerAbout:
    "GVR Gold & Silver celebrates enduring Indian jewellery traditions through finely crafted hallmarked gold and pure silver collections curated for weddings, festivities, and everyday grace.",
  seoTitle: "GVR Gold & Silver | Luxury Gold & Silver Jewellery Catalogue",
  seoDescription:
    "Explore handcrafted Gold and Silver jewellery collections at GVR Gold & Silver. Browse curated bridal, temple, and antique albums and enquire directly on WhatsApp.",
  updatedAt: new Date(0).toISOString(),
};

export const DEFAULT_HOMEPAGE_CONFIG: HomepageConfig = {
  announcementText: "Hallmarked Gold & Pure Silver Collections • Direct WhatsApp Enquiries",
  heroCraft: {
    eyebrow: "Handcrafted Heritage • Andhra Pradesh",
    headline: "Timeless Artistry,",
    headlineAccent: "Shaped by Hand.",
    description:
      "Specialising in handmade 92% pure gold ornaments, every piece at GVR Gold & Silver is shaped, engraved, and finished by master South Indian artisans—blending ancestral Andhra craftsmanship with enduring hallmarked purity.",
    goldCtaLabel: "Gold Collection",
    silverCtaLabel: "Silver Collection",
    // Set via Admin Homepage Editor or NEXT_PUBLIC_HERO_VIDEO_MP4_URL / WEBM_URL.
    // Never bundle large videos directly inside the Next.js app bundle.
    videoMp4KeyOrUrl: "",
    videoWebmKeyOrUrl: "",
    posterImageKeyOrUrl: "/images/showcase-gold.jpg",
    videoCaption: "Interactive 3D • Drag to Rotate 360°",
    videoAlt:
      "Interactive 3D luxury heirloom medallion showcasing GVR Gold & Silver craftsmanship",
  },
  heroSlides: [
    {
      id: "hero-gold-1",
      eyebrow: "GVR HERITAGE COLLECTION",
      title: "Timeless Elegance,",
      highlight: "Crafted in Gold & Silver.",
      subtitle: "Bridal Harams • Temple Necklaces • Antique Jhumkas • Pure Silver",
      ctaLabel: "Explore Gold Collection",
      ctaHref: "/gold",
      imageKeyOrUrl: "/images/hero-gold-editorial.jpg",
      metal: "gold",
    },
    {
      id: "hero-silver-2",
      eyebrow: "ARTISANAL STERLING SILVER",
      title: "Graceful Purity,",
      highlight: "For Every Celebration.",
      subtitle: "Oxidised Sets • Pooja Articles • Carved Bangles • Anklets",
      ctaLabel: "Explore Silver Collection",
      ctaHref: "/silver",
      imageKeyOrUrl: "/images/showcase-silver.jpg",
      metal: "silver",
    },
  ],
  featuredSectionTitle: "Our Signature Creations",
  featuredSectionSubtitle:
    "Hand-selected gold and silver designs cherished for intricate detailing and lasting lustre.",
  goldBannerTitle: "Gold Collection",
  goldBannerSubtitle:
    "Discover hallmarked bridal harams, temple necklaces, jhumkas, and heirloom bangles.",
  goldBannerImage: "/images/showcase-gold.jpg",
  silverBannerTitle: "Silver Collection",
  silverBannerSubtitle:
    "Explore refined sterling silver ornaments, antique sets, anklets, and sacred gifts.",
  silverBannerImage: "/images/showcase-silver.jpg",
  galleryHeading: "Curated Showcase",
  gallerySubheading: "Follow our latest album releases and craftsmanship highlights.",
  trustPillars: [
    {
      title: "BIS Hallmarked Purity",
      description: "Every gold and silver piece is crafted with assured purity and transparency.",
      icon: "award",
    },
    {
      title: "Artisan Craftsmanship",
      description: "Heirloom temple, antique, and contemporary motifs made by skilled karigars.",
      icon: "sparkles",
    },
    {
      title: "Direct WhatsApp Enquiry",
      description: "Share any design or full album instantly with our showroom team.",
      icon: "message",
    },
    {
      title: "Trusted Heritage",
      description: "Committed to personal guidance, timeless value, and enduring relationships.",
      icon: "shield",
    },
  ],
  updatedAt: new Date(0).toISOString(),
};
