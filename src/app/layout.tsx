import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "GVR Gold & Silver | Luxury Gold & Silver Jewellery Catalogue",
    template: "%s | GVR Gold & Silver",
  },
  description:
    "Discover timeless hallmarked Gold and pure Silver jewellery collections at GVR Gold & Silver. Browse curated albums and enquire directly on WhatsApp.",
  openGraph: {
    type: "website",
    siteName: "GVR Gold & Silver",
    title: "GVR Gold & Silver | Luxury Gold & Silver Jewellery",
    description:
      "Handcrafted gold and silver jewellery albums for weddings, festivities, and timeless elegance.",
    images: [
      {
        url: "/images/hero-gold-editorial.jpg",
        width: 1200,
        height: 675,
        alt: "GVR Gold & Silver Heritage Jewellery",
      },
    ],
  },
  icons: {
    icon: "/images/gvr-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen antialiased bg-[#FAF4EB] text-[#2E1A18]">
        {children}
      </body>
    </html>
  );
}

