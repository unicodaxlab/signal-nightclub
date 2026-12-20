"use client";

import dynamic from "next/dynamic";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Hairline "Turntable" figure (github.com/lucasmarkes/hairline): an isometric
 * line drawing that reacts to the pointer. Loaded client-side only. Colours
 * are mapped to SIGNAL tokens through Hairline's CSS variables.
 */
const Turntable = dynamic(() => import("@lucasmarkes/hairline/react").then((m) => m.Turntable), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
});

const hairlineVars = {
  "--hairline-plate": "#ecebe6",
  "--hairline-hi": "#1f3bff",
  "--hairline-edge": "#0d0d0d",
  "--hairline-mid": "#5c5a54",
  "--hairline-lo": "#b3afa5",
  "--hairline-stroke": "1",
} as CSSProperties;

export function SoundFigure({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)} style={hairlineVars}>
      <Turntable
        play
        intensity={0.7}
        theme="light"
        aria-label="Line drawing of a turntable that reacts to your pointer"
        className="h-full w-full"
      />
    </div>
  );
}
