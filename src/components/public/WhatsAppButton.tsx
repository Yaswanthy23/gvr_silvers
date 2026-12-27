import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

interface WhatsAppButtonProps {
  phone: string;
  message: string;
  label?: string;
  variant?: "primary" | "gold" | "outline";
  className?: string;
}

export function WhatsAppButton({
  phone,
  message,
  label = "Enquire on WhatsApp",
  variant = "primary",
  className,
}: WhatsAppButtonProps) {
  const href = buildWhatsAppUrl(phone, message);
  const styles =
    variant === "gold"
      ? "bg-[#C89D58] text-[#2E1A18] hover:bg-[#DFC084]"
      : variant === "outline"
        ? "border border-[#4A1219] text-[#4A1219] hover:bg-[#4A1219] hover:text-[#FAF4EB]"
        : "bg-[#4A1219] text-[#FAF4EB] hover:bg-[#360C11]";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] transition shadow-sm",
        styles,
        className
      )}
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
}

