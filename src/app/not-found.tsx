import Link from "next/link";
import { GvrLogo } from "@/components/brand/GvrLogo";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF4EB] flex flex-col items-center justify-center px-6 py-16 text-center">
      <GvrLogo variant="card" />
      <p className="mt-6 text-[11px] uppercase tracking-[0.26em] text-[#95692B] font-semibold">
        GVR Gold &amp; Silver
      </p>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl text-[#4A1219] font-medium">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#6E5A52]">
        The collection, album, or design you are looking for may have moved or been updated.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="bg-[#4A1219] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF4EB] hover:bg-[#360C11] transition"
        >
          Return Home
        </Link>
        <Link
          href="/collections"
          className="border border-[#C89D58] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#4A1219] hover:bg-[#EBDCC6] transition"
        >
          Browse Collections
        </Link>
      </div>
    </div>
  );
}

