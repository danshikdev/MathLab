import Link from "next/link";
import { Illustration } from "@/components/ui/Illustration";
import { cn } from "@/lib/cn";

export function Logo({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="MathLab — басты бет">
      <Illustration name="logo-mark" alt="" className="w-11 shrink-0 drop-shadow-md" priority sizes="44px" />
      {!compact && (
        <span className={cn("font-display text-[22px] font-black tracking-tight", dark ? "text-navy-800" : "text-white")}>
          Math<span className={dark ? "text-brand-600" : "text-cyan-300"}>Lab</span>
        </span>
      )}
    </Link>
  );
}
