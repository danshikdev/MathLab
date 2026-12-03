"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Illustration } from "@/components/ui/Illustration";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";
import { NAV_ITEMS, isActive } from "./nav";

/**
 * Desktop (lg+): full sidebar with labels.
 * Tablet (md): compact icon rail with tooltips.
 * Mobile: hidden — BottomNav takes over.
 */
export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-3 left-3 z-30 hidden w-20 flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-navy-800 via-navy-700 to-brand-700 p-3 text-white shadow-lift md:flex lg:w-64 lg:p-4">
      {/* subtle grid texture */}
      <div className="grid-paper-light pointer-events-none absolute inset-0" />

      <div className="relative mb-8 flex justify-center pt-2 lg:justify-start lg:px-2">
        <span className="lg:hidden">
          <Logo compact />
        </span>
        <span className="hidden lg:block">
          <Logo />
        </span>
      </div>

      <nav className="relative flex flex-col gap-1.5" aria-label="Негізгі мәзір">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              title={item.label}
              className={cn(
                "group relative flex h-12 items-center justify-center gap-3 rounded-2xl px-3 text-[15px] font-semibold transition-colors lg:justify-start lg:px-4",
                active ? "text-navy-800" : "text-white/75 hover:bg-white/10 hover:text-white",
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-2xl bg-white shadow-lg"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon className={cn("relative size-5 shrink-0", active && "text-brand-600")} strokeWidth={2.2} />
              <span className="relative hidden lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Promo card with mascot — desktop only */}
      <div className="relative mt-auto hidden lg:block">
        <div className="relative rounded-3xl bg-white/10 p-4 pt-20 ring-1 ring-white/15 backdrop-blur">
          <Illustration
            name="mascot-study"
            alt=""
            className="absolute -top-14 left-1/2 w-24 -translate-x-1/2 animate-float-slow drop-shadow-xl"
            sizes="96px"
          />
          <p className="font-display text-[15px] font-extrabold leading-snug">Күн сайын 10 сұрақ</p>
          <p className="mt-1 text-xs leading-relaxed text-white/70">Қысқа тест — математиканы жүйелі қайталаудың оңай жолы.</p>
        </div>
      </div>
    </aside>
  );
}
