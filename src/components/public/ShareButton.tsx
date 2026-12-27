"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ShareButtonProps {
  title: string;
  text: string;
  path?: string;
  label?: string;
  className?: string;
  variant?: "outline" | "dark" | "gold" | "icon";
}

export function ShareButton({
  title,
  text,
  path,
  label = "Share",
  className,
  variant = "outline",
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = path
      ? `${window.location.origin}${path.startsWith("/") ? path : `/${path}`}`
      : window.location.href;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // User cancelled or share failed; fall through to copy
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors in restricted browsers
    }
  }

  const baseStyles =
    variant === "icon"
      ? "inline-flex items-center justify-center h-9 w-9 rounded-full border border-[#DEC9A7] bg-[#FAF4EB]/95 text-[#4A1219] hover:border-[#C89D58] hover:bg-[#4A1219] hover:text-[#FAF4EB] transition"
      : variant === "dark"
        ? "inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-semibold bg-[#4A1219] text-[#FAF4EB] hover:bg-[#360C11] transition"
        : variant === "gold"
          ? "inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-semibold bg-[#C89D58] text-[#2E1A18] hover:bg-[#DFC084] transition"
          : "inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-semibold border border-[#C89D58] text-[#4A1219] hover:bg-[#4A1219] hover:text-[#FAF4EB] transition";

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={label}
      className={cn(baseStyles, "cursor-pointer", className)}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Share2 className="h-3.5 w-3.5" />
      )}
      {variant !== "icon" && <span>{copied ? "Link Copied" : label}</span>}
    </button>
  );
}

