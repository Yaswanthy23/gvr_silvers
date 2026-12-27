import { cn } from "@/lib/utils";

export function OrnamentalDivider({
  label,
  className,
  dark = false,
}: {
  label?: string;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("flex items-center justify-center gap-4", className)}>
      <span
        className={cn(
          "h-px flex-1 max-w-[120px]",
          dark ? "bg-[#C89D58]/40" : "bg-[#C89D58]/60"
        )}
      />
      {label ? (
        <h2
          className={cn(
            "font-display text-2xl sm:text-3xl tracking-[0.12em] uppercase text-center",
            dark ? "text-[#FAF4EB]" : "text-[#4A1219]"
          )}
        >
          {label}
        </h2>
      ) : (
        <span className="inline-block h-2 w-2 rotate-45 bg-[#C89D58]" />
      )}
      <span
        className={cn(
          "h-px flex-1 max-w-[120px]",
          dark ? "bg-[#C89D58]/40" : "bg-[#C89D58]/60"
        )}
      />
    </div>
  );
}

