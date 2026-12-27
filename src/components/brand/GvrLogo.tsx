import { cn } from "@/lib/utils";

interface GvrLogoProps {
  variant?: "header" | "footer" | "card" | "compact";
  className?: string;
}

/**
 * Renders the exact official attached GVR Gold & Silver logo image.
 * Never recreate, redraw, or substitute this logo.
 */
export function GvrLogo({ variant = "header", className }: GvrLogoProps) {
  const sizeClass =
    variant === "header"
      ? "h-12 w-12 sm:h-14 sm:w-14"
      : variant === "footer"
        ? "h-20 w-20"
        : variant === "card"
          ? "h-24 w-24"
          : "h-10 w-10";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-3 shrink-0 select-none",
        className
      )}
    >
      <span
        className={cn(
          "relative overflow-hidden rounded-sm border border-[#C89D58]/70 bg-[#FAF4EB] shadow-sm",
          sizeClass
        )}
      >
        {/* Official GVR Gold & Silver logo image */}
        <img
          src="/images/gvr-logo.jpg"
          alt="GVR Gold & Silver Official Logo"
          className="h-full w-full object-cover"
        />
      </span>
      {variant !== "card" && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display font-semibold tracking-[0.14em] uppercase",
              variant === "header" || variant === "footer"
                ? "text-base sm:text-lg text-[#FAF4EB]"
                : "text-sm text-[#4A1219]"
            )}
          >
            GVR
          </span>
          <span
            className={cn(
              "text-[9px] sm:text-[10px] tracking-[0.26em] uppercase mt-1",
              variant === "header" || variant === "footer"
                ? "text-[#DFC084]"
                : "text-[#7A5326]"
            )}
          >
            Gold &amp; Silver
          </span>
        </span>
      )}
    </span>
  );
}

