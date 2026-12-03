import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "brand" | "success" | "danger" | "muted" | "cyan" | "gold";

const tones: Record<Tone, string> = {
  brand: "bg-brand-100 text-brand-700",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  muted: "bg-slate-100 text-muted",
  cyan: "bg-cyan-soft text-cyan-700",
  gold: "bg-amber-100 text-amber-700",
};

export function Badge({ tone = "brand", icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap", tones[tone], className)}>
      {icon}
      {children}
    </span>
  );
}
