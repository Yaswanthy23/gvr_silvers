export type WorkshopHotspotId =
  | "artisan"
  | "finishing"
  | "tools"
  | "loupe"
  | "necklace"
  | "pendant";

export interface WorkshopHotspot {
  id: WorkshopHotspotId;
  label: string;
  side: "left" | "right";
  icon: "user" | "feather" | "wrench" | "sparkles" | "gem" | "crown";
  /** Percentage coordinate on the real photograph (public/images/artisan-poster.jpg) */
  xPct: number;
  yPct: number;
  /** CSS zoom scale when smoothly focusing into this craft area */
  zoomScale: number;
  title: string;
  subtitle: string;
  description: string;
  detailPoints: string[];
  supports3DInspect?: boolean;
}

export const ARTISAN_HERO_IMAGE = "/images/artisan-poster.jpg";

/**
 * Calibrated hotspot markers mapped directly onto the authentic
 * Andhra Pradesh goldsmith workshop photograph.
 */
export const PHOTO_HOTSPOTS: WorkshopHotspot[] = [
  {
    id: "artisan",
    label: "Master Goldsmith",
    side: "right",
    icon: "user",
    xPct: 68,
    yPct: 19,
    zoomScale: 2.0,
    title: "Master South Indian Goldsmith",
    subtitle: "Andhra Pradesh Heritage Karigar",
    description:
      "With decades of generational mastery, our senior artisan guides every chisel stroke by eye, bringing authentic South Indian warmth and precision to each GVR Gold & Silver creation.",
    detailPoints: [
      "Traditional hand-guided posture & optical spectacles",
      "Decades of bridal & temple goldsmithing experience",
      "Unmatched patience for delicate heirloom detailing",
    ],
  },
  {
    id: "finishing",
    label: "Hand Finishing",
    side: "left",
    icon: "feather",
    xPct: 47,
    yPct: 50,
    zoomScale: 2.25,
    title: "Precision Chisel & Hand Finishing",
    subtitle: "Live Engraving on Carving Block",
    description:
      "Using a tapered steel burin in his right hand while steadying the necklace with his left, the artisan carves fine highlights that give genuine handmade gold its living lustre.",
    detailPoints: [
      "Two-handed stabilization over seasoned wood block",
      "Fine micro-strokes sharpen every floral contour",
      "Zero automated stamping on signature bridal pieces",
    ],
  },
  {
    id: "tools",
    label: "Traditional Tools",
    side: "left",
    icon: "wrench",
    xPct: 16,
    yPct: 69,
    zoomScale: 2.2,
    title: "Traditional Goldsmith Tools",
    subtitle: "Chasing Hammer • Tweezers • Diya",
    description:
      "Time-honoured hand tools—forged chasing hammers, pointed tweezers, and a brass oil lamp—shape pure 22K gold into heirloom temple jewellery without heavy factory machinery.",
    detailPoints: [
      "Balanced metal hammer for subtle relief chasing",
      "Fine tweezers place individual nakshi gold beads",
      "Warm brass diya honors traditional workshop craft",
    ],
  },
  {
    id: "loupe",
    label: "Jeweller's Loupe",
    side: "left",
    icon: "sparkles",
    xPct: 24,
    yPct: 86,
    zoomScale: 2.4,
    title: "10x Folding Brass Loupe",
    subtitle: "Micro-Detail Quality Inspection",
    description:
      "Every bead seam, bezel edge, and gemstone prong is examined under a classic folding brass magnifying loupe to guarantee lasting durability and flawless finish.",
    detailPoints: [
      "Inspects micro-soldering & smooth inner edges",
      "Verifies stone alignment before final polishing",
      "Ensures heirloom comfort against the skin",
    ],
  },
  {
    id: "necklace",
    label: "Handmade Necklace",
    side: "right",
    icon: "gem",
    xPct: 50,
    yPct: 73,
    zoomScale: 2.15,
    title: "22K Temple Haram Necklace",
    subtitle: "Handcrafted Floral & Sacred Links",
    description:
      "An intricate South Indian bridal haram crafted from individually sculpted 22K gold links, shimmering floral motifs, and delicate drop beads laid carefully across the bench.",
    detailPoints: [
      "BIS hallmarked 22K gold handcrafted links",
      "Traditional Andhra temple relief geometry",
      "Inspect the layered 3D necklace structure up close",
    ],
    supports3DInspect: true,
  },
  {
    id: "pendant",
    label: "Intricate Pendant",
    side: "right",
    icon: "crown",
    xPct: 43,
    yPct: 82,
    zoomScale: 2.45,
    title: "Sculpted Lakshmi Pendant",
    subtitle: "Nakshi Relief & Ghungroo Drops",
    description:
      "The centerpiece medallion showcases deep temple relief chasing framed by a beaded halo and tiny clustered gold drop beads that shimmer gracefully with every movement.",
    detailPoints: [
      "Hand-embossed sacred medallion centerpiece",
      "Symmetrical beaded gold filigree border",
      "Clustered gold drop fringe along the base",
    ],
    supports3DInspect: true,
  },
];
