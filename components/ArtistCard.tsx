"use client";

import { ArrowUpRight } from "lucide-react";
import { Photo } from "./ui/Photo";
import type { Artist } from "@/data/artists";
import { cn } from "@/lib/utils";

export function ArtistCard({
  artist,
  onOpen,
  className,
  index,
}: {
  artist: Artist;
  onOpen?: (a: Artist) => void;
  className?: string;
  index?: number;
}) {
  return (
    <article className={cn("group relative overflow-hidden rounded-none border border-line bg-sand", className)}>
      <div className="relative aspect-[3/4] overflow-hidden">
        <Photo
          src={artist.image}
          alt={`${artist.name} performing (stock photo)`}
          sizes="(min-width:1024px) 25vw, (min-width:640px) 45vw, 90vw"
          tint="deep"
          imgClassName="transition duration-[1.4s] ease-lux grayscale group-hover:scale-105 group-hover:grayscale-0"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/20 to-transparent" />
        {index !== undefined && (
          <span className="absolute left-5 top-5 font-display text-sm font-medium text-klein">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
        <span className="absolute right-5 top-5 rounded-none bg-paper/60 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-fog backdrop-blur">
          {artist.type === "resident" ? "Resident" : "Guest"}
        </span>
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-xs text-klein">{artist.genres.join(" · ")}</p>
          <h3 className="mt-1 font-display text-3xl font-medium tracking-tight">{artist.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-mist">{artist.tagline}</p>
        </div>
      </div>
      {onOpen && (
        <button
          onClick={() => onOpen(artist)}
          className="flex w-full items-center justify-between border-t border-line px-5 py-4 text-sm font-semibold transition hover:bg-klein hover:text-paper"
          aria-label={`View ${artist.name} profile`}
        >
          View profile
          <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
        </button>
      )}
    </article>
  );
}
