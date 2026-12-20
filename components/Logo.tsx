"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * SIGNAL logo concept: four ascending signal bars (a level meter / reception
 * icon) beside a condensed wordmark and the Manchester dialling code.
 * Replace with final artwork when available.
 */
export function LogoMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  const bars = [9, 14, 19, 24];
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <rect width="32" height="32" fill="#1f3bff" />
      {bars.map((h, i) =>
        animated ? (
          <motion.rect
            key={i}
            x={6 + i * 5.4}
            width="3.6"
            fill="#ecebe6"
            initial={{ height: 0, y: 28 }}
            animate={{ height: h, y: 28 - h }}
            transition={{ duration: 0.8, delay: 0.2 + i * 0.12, ease: [0.65, 0, 0.35, 1] as const }}
          />
        ) : (
          <rect key={i} x={6 + i * 5.4} y={28 - h} width="3.6" height={h} fill="#ecebe6" />
        ),
      )}
    </svg>
  );
}

export function Logo({ className, withMark = true }: { className?: string; withMark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {withMark && <LogoMark />}
      <span className="font-display text-[1.7rem] uppercase leading-none tracking-[0.02em]">Signal</span>
      <span className="hidden font-mono text-[10px] leading-none text-mist sm:inline">/0161</span>
    </span>
  );
}

export function AnimatedWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)} aria-label="SIGNAL">
      <LogoMark animated className="size-10" />
      <motion.span
        aria-hidden
        className="font-mono text-xs uppercase tracking-[0.1em]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        Signal / Warehouse club / 0161
      </motion.span>
    </span>
  );
}
