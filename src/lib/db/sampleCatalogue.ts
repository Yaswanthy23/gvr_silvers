import type {
  AlbumRecord,
  CategoryRecord,
  DesignDetailRecord,
  DesignImageRecord,
  DesignSummaryRecord,
  MetalType,
} from "../types";

interface SampleCategorySpec {
  id: string;
  metal: MetalType;
  name: string;
  slug: string;
  shortLabel: string;
  description: string;
  image: string;
  featured: boolean;
  designTitles: string[];
}

/**
 * Demonstration catalogue using the exact existing GVR Gold & Silver domain schema.
 * Each category carries 4 sample designs (easy for the admin to replace later via
 * Admin Dashboard or Cloudinary / AWS S3 uploads).
 */
const SAMPLE_CATEGORY_SPECS: SampleCategorySpec[] = [
  // ========================
  // 10 GOLD CATEGORIES
  // ========================
  {
    id: "demo-g-necklaces",
    metal: "gold",
    name: "Gold Necklaces",
    slug: "gold-necklaces",
    shortLabel: "Temple chokers & bridal sets",
    description: "Handcrafted 22K gold necklaces shaped with sacred temple motifs and floral granulation.",
    image: "/images/catalogue/gold/necklaces.jpg",
    featured: true,
    designTitles: [
      "Lakshmi Floral Choker",
      "Mayura Nakshi Necklace",
      "Kemp Heritage Collar",
      "Surya Granulated Necklace",
    ],
  },
  {
    id: "demo-g-earrings",
    metal: "gold",
    name: "Gold Earrings",
    slug: "gold-earrings",
    shortLabel: "Filigree jhumkas & drops",
    description: "Intricate bell jhumkas, chandbalis, and timeless everyday studs in 22K gold.",
    image: "/images/catalogue/gold/earrings.jpg",
    featured: true,
    designTitles: [
      "Temple Bell Jhumkas",
      "Pearl Drop Chandbalis",
      "Lotus Filigree Studs",
      "Peacock Bridal Jhumkas",
    ],
  },
  {
    id: "demo-g-rings",
    metal: "gold",
    name: "Gold Rings",
    slug: "gold-rings",
    shortLabel: "Engraved bands & statements",
    description: "Classic and ceremonial 22K gold rings adorned with floral chasing and precious accents.",
    image: "/images/catalogue/gold/rings.jpg",
    featured: true,
    designTitles: [
      "Ruby Floral Statement Ring",
      "Engraved Heritage Band",
      "Peacock Signet Ring",
      "Temple Coin Motif Ring",
    ],
  },
  {
    id: "demo-g-bangles",
    metal: "gold",
    name: "Gold Bangles",
    slug: "gold-bangles",
    shortLabel: "Nakshi kadas & pairs",
    description: "Hand-carved South Indian gold bangles and heavy bridal kadas crafted in pure 22K gold.",
    image: "/images/catalogue/gold/bangles.jpg",
    featured: true,
    designTitles: [
      "Peacock Nakshi Kada Pair",
      "Floral Carved Gold Bangles",
      "Beaded Temple Bangle Set",
      "Heritage Bridal Kada",
    ],
  },
  {
    id: "demo-g-bracelets",
    metal: "gold",
    name: "Gold Bracelets",
    slug: "gold-bracelets",
    shortLabel: "Refined cuffs & link wear",
    description: "Graceful handmade gold bracelets balancing antique artistry with everyday comfort.",
    image: "/images/catalogue/gold/bracelets.jpg",
    featured: false,
    designTitles: [
      "Antique Floral Cuff",
      "Handwoven Link Bracelet",
      "Filigree Charm Bracelet",
      "Classic Oval Gold Bracelet",
    ],
  },
  {
    id: "demo-g-chains",
    metal: "gold",
    name: "Gold Chains",
    slug: "gold-chains",
    shortLabel: "Handwoven rope & link chains",
    description: "Durable South Indian hand-linked rope, box, and thali chains crafted for daily lustre.",
    image: "/images/catalogue/gold/chains.jpg",
    featured: false,
    designTitles: [
      "Handwoven Rope Chain",
      "Traditional Box-Link Chain",
      "Layered Festive Chain",
      "Classic Curb Gold Chain",
    ],
  },
  {
    id: "demo-g-pendants",
    metal: "gold",
    name: "Gold Pendants",
    slug: "gold-pendants",
    shortLabel: "Sacred & floral medallions",
    description: "Sculpted gold pendants highlighting temple iconography, nakshi reliefs, and ruby drops.",
    image: "/images/catalogue/gold/pendants.jpg",
    featured: false,
    designTitles: [
      "Lakshmi Medallion Pendant",
      "Lotus Temple Locket",
      "Ruby Halo Gold Pendant",
      "Ghungroo Drop Pendant",
    ],
  },
  {
    id: "demo-g-harams",
    metal: "gold",
    name: "Gold Harams",
    slug: "gold-harams",
    shortLabel: "Grand bridal long harams",
    description: "Statement heirloom long harams crafted with mango, kasu, and sacred temple relief links.",
    image: "/images/catalogue/gold/harams.jpg",
    featured: true,
    designTitles: [
      "Royal Bridal Mango Haram",
      "Kasu Coin Long Haram",
      "Gajalakshmi Temple Haram",
      "Layered Pearl Gold Haram",
    ],
  },
  {
    id: "demo-g-mangalsutra",
    metal: "gold",
    name: "Gold Mangalsutra",
    slug: "gold-mangalsutra",
    shortLabel: "Sacred black-bead traditions",
    description: "Auspicious South Indian mangalsutra and thali designs uniting heritage gold with fine black beads.",
    image: "/images/catalogue/gold/mangalsutra.jpg",
    featured: false,
    designTitles: [
      "Traditional Black-Bead Thali",
      "Floral Gold Mangalsutra",
      "Short Contemporary Mangalsutra",
      "Double-Strand Heritage Thali",
    ],
  },
  {
    id: "demo-g-vaddanams",
    metal: "gold",
    name: "Gold Vaddanams",
    slug: "gold-vaddanams",
    shortLabel: "Ornate bridal waist belts",
    description: "Exquisite bridal vaddanams embossed with traditional temple artistry and hanging pearl fringes.",
    image: "/images/catalogue/gold/vaddanams.jpg",
    featured: false,
    designTitles: [
      "Lakshmi Temple Vaddanam",
      "Peacock Motif Waist Belt",
      "Kasulaperu Bridal Vaddanam",
      "Antique Oddiyanam Belt",
    ],
  },

  // ========================
  // 11 SILVER CATEGORIES
  // ========================
  {
    id: "demo-s-chains",
    metal: "silver",
    name: "Silver Chains",
    slug: "silver-chains",
    shortLabel: "Pure sterling daily chains",
    description: "Sleek and oxidized 92.5 sterling silver chains finished with smooth links and lasting sheen.",
    image: "/images/catalogue/silver/chains.jpg",
    featured: true,
    designTitles: [
      "Sterling Rope Chain",
      "Oxidised Figaro Chain",
      "Box-Link Silver Chain",
      "Layered Everyday Chain",
    ],
  },
  {
    id: "demo-s-rings",
    metal: "silver",
    name: "Silver Rings",
    slug: "silver-rings",
    shortLabel: "Minimal & carved sterling",
    description: "Hand-finished sterling silver rings featuring oxidized tribal motifs and modern silhouettes.",
    image: "/images/catalogue/silver/rings.jpg",
    featured: true,
    designTitles: [
      "Oxidised Floral Band",
      "Carved Lotus Sterling Ring",
      "Minimalist Silver Ring",
      "Classic Gemstone Ring",
    ],
  },
  {
    id: "demo-s-anklets",
    metal: "silver",
    name: "Silver Anklets",
    slug: "silver-anklets",
    shortLabel: "Classic ghungroo payals",
    description: "Melodious traditional silver payals and delicate contemporary anklets crafted for comfort.",
    image: "/images/catalogue/silver/anklets.jpg",
    featured: true,
    designTitles: [
      "Ghungroo Bridal Payals",
      "Antique Oxidised Anklets",
      "Minimal Chain Anklet Pair",
      "Temple Bell Silver Payal",
    ],
  },
  {
    id: "demo-s-bracelets",
    metal: "silver",
    name: "Silver Bracelets",
    slug: "silver-bracelets",
    shortLabel: "Carved cuffs & charm links",
    description: "Refined sterling silver bracelets blending graceful traditional engraving with everyday ease.",
    image: "/images/catalogue/silver/bracelets.svg",
    featured: false,
    designTitles: [
      "Engraved Sterling Cuff",
      "Woven Silver Bracelet",
      "Beaded Charm Bracelet",
      "Open Filigree Wrist Cuff",
    ],
  },
  {
    id: "demo-s-bangles",
    metal: "silver",
    name: "Silver Bangles",
    slug: "silver-bangles",
    shortLabel: "Antique & smooth sterling",
    description: "Timeless silver bangles and statement cuffs featuring oxidized relief patterns.",
    image: "/images/catalogue/silver/bangles.jpg",
    featured: true,
    designTitles: [
      "Oxidised Kada Pair",
      "Carved Heritage Bangles",
      "Smooth Daily Sterling Pair",
      "Beaded Edge Silver Kada",
    ],
  },
  {
    id: "demo-s-earrings",
    metal: "silver",
    name: "Silver Earrings",
    slug: "silver-earrings",
    shortLabel: "Oxidised jhumkas & chandbalis",
    description: "Handcrafted sterling silver jhumkas, drops, and studs adorned with intricate granulation.",
    image: "/images/catalogue/silver/earrings.jpg",
    featured: false,
    designTitles: [
      "Oxidised Dome Jhumkas",
      "Peacock Sterling Chandbalis",
      "Silver Bead Drop Earrings",
      "Temple Motif Studs",
    ],
  },
  {
    id: "demo-s-pooja",
    metal: "silver",
    name: "Silver Pooja Items",
    slug: "silver-pooja-items",
    shortLabel: "Deepams, bells & thalis",
    description: "Sacred pure silver lamps, kalash vessels, and pooja thalis designed for serene rituals.",
    image: "/images/catalogue/silver/pooja-items.svg",
    featured: false,
    designTitles: [
      "Nakshi Silver Pooja Thali",
      "Kamakshi Deepam Lamp",
      "Pure Silver Kalash",
      "Engraved Aarti Bell",
    ],
  },
  {
    id: "demo-s-articles",
    metal: "silver",
    name: "Silver Articles",
    slug: "silver-articles",
    shortLabel: "Bowls, tumblers & trays",
    description: "Heirloom household silver articles crafted with fine polish and timeless decorative borders.",
    image: "/images/catalogue/silver/articles.svg",
    featured: false,
    designTitles: [
      "Fluted Silver Bowl Set",
      "Embossed Serving Tray",
      "Classic Silver Tumbler",
      "Traditional Kumkum Box",
    ],
  },
  {
    id: "demo-s-coins",
    metal: "silver",
    name: "Silver Coins",
    slug: "silver-coins",
    shortLabel: "Pure auspicious silver coins",
    description: "Fine 999 pure silver Lakshmi and Ganesh coins ideal for festivals, milestones, and blessings.",
    image: "/images/catalogue/silver/coins.svg",
    featured: false,
    designTitles: [
      "Lakshmi 999 Silver Coin (10g)",
      "Ganesh Auspicious Coin (20g)",
      "Wedding Keepsake Coin (50g)",
      "Floral Blessing Silver Coin",
    ],
  },
  {
    id: "demo-s-idols",
    metal: "silver",
    name: "Silver Idols",
    slug: "silver-idols",
    shortLabel: "Sacred handcrafted murtis",
    description: "Detailed sterling silver idols sculpted for home altars, housewarmings, and spiritual gifting.",
    image: "/images/catalogue/silver/idols.svg",
    featured: false,
    designTitles: [
      "Lakshmi Devi Silver Idol",
      "Seated Ganesha Silver Murti",
      "Balaji Antique Silver Idol",
      "Radha Krishna Keepsake Idol",
    ],
  },
  {
    id: "demo-s-gifts",
    metal: "silver",
    name: "Silver Gift Collections",
    slug: "silver-gift-collections",
    shortLabel: "Boxed wedding & festive gifts",
    description: "Curated velvet-boxed silver gift sets crafted for weddings, naming ceremonies, and celebrations.",
    image: "/images/catalogue/silver/gift-collections.svg",
    featured: false,
    designTitles: [
      "Velvet Diya Gift Set",
      "Wedding Silver Bowl Pair",
      "Festive Coin & Box Set",
      "Baby Keepsake Silver Set",
    ],
  },
];

const DEMO_TIMESTAMP = "2026-12-01T00:00:00.000Z";

export function getGoldHeroShowcaseSlides() {
  return SAMPLE_CATEGORY_SPECS.filter((c) => c.metal === "gold").map((c) => ({
    slug: c.slug,
    name: c.name,
    label: c.shortLabel,
    image: c.image,
  }));
}

export function getSampleCategories(metal: MetalType): CategoryRecord[] {
  return SAMPLE_CATEGORY_SPECS.filter((c) => c.metal === metal).map((c, idx) => ({
    id: c.id,
    metal: c.metal,
    name: c.name,
    slug: c.slug,
    description: c.description,
    coverImageKey: c.image,
    coverThumbKey: c.image,
    sortOrder: (idx + 1) * 10,
    isActive: true,
    isFeatured: c.featured,
    albumCount: 1,
    createdAt: DEMO_TIMESTAMP,
    updatedAt: DEMO_TIMESTAMP,
  }));
}

export function getSampleCategoryBySlug(
  metal: MetalType,
  slug: string
): CategoryRecord | null {
  return getSampleCategories(metal).find((c) => c.slug === slug) ?? null;
}

function buildAlbumForSpec(spec: SampleCategorySpec, idx: number): AlbumRecord {
  return {
    id: `alb-${spec.id}`,
    categoryId: spec.id,
    categoryName: spec.name,
    categorySlug: spec.slug,
    metal: spec.metal,
    title: `${spec.name} Showcase`,
    slug: `${spec.slug}-showcase`,
    description: `${spec.description} (Demonstration sample album — replaceable anytime from the GVR Admin Dashboard.)`,
    coverImageKey: spec.image,
    coverThumbKey: spec.image,
    status: "published",
    sortOrder: (idx + 1) * 10,
    isFeatured: spec.featured,
    designCount: spec.designTitles.length,
    tags: [spec.metal, spec.name.toLowerCase(), "handmade"],
    createdAt: DEMO_TIMESTAMP,
    updatedAt: DEMO_TIMESTAMP,
  };
}

export function getSampleAlbumsByMetal(metal: MetalType): AlbumRecord[] {
  return SAMPLE_CATEGORY_SPECS.filter((c) => c.metal === metal).map((spec, idx) =>
    buildAlbumForSpec(spec, idx)
  );
}

export function getSampleAlbumsByCategory(categoryId: string): AlbumRecord[] {
  const idx = SAMPLE_CATEGORY_SPECS.findIndex((c) => c.id === categoryId);
  if (idx === -1) return [];
  return [buildAlbumForSpec(SAMPLE_CATEGORY_SPECS[idx], idx)];
}

export function getSampleAlbumBySlug(slug: string): AlbumRecord | null {
  const idx = SAMPLE_CATEGORY_SPECS.findIndex((c) => `${c.slug}-showcase` === slug);
  if (idx === -1) return null;
  return buildAlbumForSpec(SAMPLE_CATEGORY_SPECS[idx], idx);
}

function buildDesignsForSpec(spec: SampleCategorySpec): DesignSummaryRecord[] {
  const albumSlug = `${spec.slug}-showcase`;
  const purity = spec.metal === "gold" ? "22K Hallmarked" : "92.5 Sterling";
  return spec.designTitles.map((title, dIdx) => {
    const codePrefix = spec.metal === "gold" ? "GVR-G" : "GVR-S";
    const id = `des-${spec.id}-${dIdx + 1}`;
    const slug = `${spec.slug}-design-${dIdx + 1}`;
    return {
      id,
      albumId: `alb-${spec.id}`,
      albumTitle: `${spec.name} Showcase`,
      albumSlug,
      categoryId: spec.id,
      categoryName: spec.name,
      metal: spec.metal,
      title,
      designCode: `${codePrefix}-${spec.slug.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase()}${dIdx + 1}`,
      slug,
      purity,
      weightApprox: spec.metal === "gold" ? "Available in custom weights" : "Pure hallmarked finish",
      description: `${title} from our demonstration ${spec.name} collection. Message GVR Gold & Silver on WhatsApp for showroom availability and custom sizing.`,
      status: "published",
      sortOrder: (dIdx + 1) * 10,
      isFeatured: spec.featured && dIdx === 0,
      primaryImageKey: spec.image,
      primaryThumbKey: spec.image,
      imageCount: 1,
      tags: [spec.metal, spec.name.toLowerCase()],
      createdAt: DEMO_TIMESTAMP,
      updatedAt: DEMO_TIMESTAMP,
    };
  });
}

export function getSampleDesignsByMetal(metal: MetalType): DesignSummaryRecord[] {
  return SAMPLE_CATEGORY_SPECS.filter((c) => c.metal === metal).flatMap(
    buildDesignsForSpec
  );
}

export function getSampleDesignsByAlbum(albumId: string): DesignSummaryRecord[] {
  const spec = SAMPLE_CATEGORY_SPECS.find((c) => `alb-${c.id}` === albumId);
  if (!spec) return [];
  return buildDesignsForSpec(spec);
}

export function getSampleFeaturedDesigns(limit = 5): DesignSummaryRecord[] {
  const goldFeatured = getSampleDesignsByMetal("gold").filter((d) => d.isFeatured);
  const silverFeatured = getSampleDesignsByMetal("silver").filter((d) => d.isFeatured);
  return [...goldFeatured.slice(0, 3), ...silverFeatured.slice(0, 2)].slice(0, limit);
}

export function getSampleDesignBySlug(slug: string): DesignDetailRecord | null {
  for (const spec of SAMPLE_CATEGORY_SPECS) {
    const match = buildDesignsForSpec(spec).find((d) => d.slug === slug);
    if (match) {
      const img: DesignImageRecord = {
        id: `img-${match.id}`,
        designId: match.id,
        albumId: match.albumId,
        metal: match.metal,
        originalKey: spec.image,
        thumbKey: spec.image,
        altText: `${match.title} — GVR Gold & Silver`,
        contentType: "image/jpeg",
        sizeBytes: 0,
        sortOrder: 0,
        isPrimary: true,
        createdAt: DEMO_TIMESTAMP,
      };
      return { ...match, images: [img] };
    }
  }
  return null;
}
