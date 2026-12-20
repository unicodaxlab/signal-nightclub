import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** Black-and-white grade with an optional Klein-blue duotone, so every photo sits in the brand. */
  tint?: "none" | "soft" | "deep";
};

/**
 * Brand-graded photo. Fills its (positioned) parent. Uses next/image for
 * responsive sizing, lazy loading and modern formats.
 */
export function Photo({ src, alt, sizes = "100vw", priority, className, imgClassName, tint = "soft" }: Props) {
  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-bone", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover grayscale contrast-[1.15]", imgClassName)}
      />
      {tint === "deep" && (
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-klein mix-blend-screen opacity-80" />
      )}
      {tint === "soft" && <div aria-hidden className="pointer-events-none absolute inset-0 bg-paper/10 mix-blend-multiply" />}
    </div>
  );
}
