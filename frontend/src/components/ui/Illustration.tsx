import Image from "next/image";
import { ASSETS, assetSrc } from "@/data/assets";
import type { AssetKey } from "@/lib/types";
import { cn } from "@/lib/cn";

interface IllustrationProps {
  name: AssetKey;
  /** Width/height classes. Height is always auto so proportions are preserved. */
  className?: string;
  priority?: boolean;
  /** Pass "" for purely decorative images. */
  alt?: string;
  sizes?: string;
}

/** Renders a transparent PNG from public/images/mathlab with its intrinsic aspect ratio. */
export function Illustration({ name, className, priority, alt, sizes = "(max-width: 768px) 50vw, 400px" }: IllustrationProps) {
  const meta = ASSETS[name];
  return (
    <Image
      src={assetSrc(name)}
      width={meta.w}
      height={meta.h}
      alt={alt ?? meta.alt}
      priority={priority}
      sizes={sizes}
      draggable={false}
      className={cn("pointer-events-none h-auto select-none object-contain", className)}
    />
  );
}
