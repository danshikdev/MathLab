"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface ProgressRingProps {
  value: number; // 0..100
  size?: number;
  stroke?: number;
  label?: string;
  className?: string;
  tone?: "success" | "brand" | "danger" | "gold";
}

const toneColor = { success: "#19a463", brand: "#6d45e6", danger: "#e2445c", gold: "#f0a419" };

/** Circular percentage indicator. Text is real HTML, not part of an image. */
export function ProgressRing({ value, size = 148, stroke = 12, label, className, tone = "success" }: ProgressRingProps) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ece8ff" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={toneColor[tone]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (clamped / 100) * c }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          style={{ strokeDashoffset: c - (clamped / 100) * c }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-3xl font-black leading-none text-ink">{Math.round(clamped)}%</div>
          {label && <div className="mt-1 text-xs font-semibold text-muted">{label}</div>}
        </div>
      </div>
    </div>
  );
}
