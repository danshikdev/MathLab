"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { NAV_ITEMS, isActive } from "./nav";

/** Mobile bottom navigation (< md). */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Негізгі мәзір"
      className="fixed inset-x-3 bottom-3 z-40 rounded-[26px] border border-white/70 bg-white/90 px-1.5 py-1.5 shadow-lift backdrop-blur-md md:hidden"
      style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="relative flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[10.5px] font-bold"
              >
                {active && (
                  <motion.span
                    layoutId="bottom-active"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-b from-brand-100 to-brand-50"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon className={cn("relative size-[22px]", active ? "text-brand-600" : "text-muted")} strokeWidth={2.2} />
                <span className={cn("relative", active ? "text-brand-700" : "text-muted")}>{item.short}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
