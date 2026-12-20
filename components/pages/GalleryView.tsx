"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Gallery } from "../Gallery";
import { InstagramIcon } from "../icons/Social";
import { ButtonLink } from "../ui/Button";
import { Photo } from "../ui/Photo";
import { social } from "@/config/social";
import { gallery, GALLERY_CATEGORIES, type GalleryCategory } from "@/data/gallery";
import { images } from "@/data/images";
import { cn } from "@/lib/utils";

export function GalleryView() {
  const [cat, setCat] = useState<GalleryCategory | "All">("All");
  const items = cat === "All" ? gallery : gallery.filter((g) => g.category === cat);

  return (
    <>
      {/* Magazine cover masthead */}
      <section className="container-lux pt-32 sm:pt-40">
        <div className="grid gap-8 border-b border-line pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between border-y border-line py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-mist">
              <span>Issue 07</span>
              <span>Winter season</span>
              <span className="hidden sm:inline">The SIGNAL Journal</span>
            </div>
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] as const }}
              className="mt-6 font-display text-[clamp(4.5rem,17vw,15rem)] font-medium leading-[0.8] tracking-[-0.06em]"
            >
              NIGHT<span className="font-serif font-normal italic tracking-[-0.02em] text-klein">s</span>
            </motion.h1>
          </div>
          <div className="lg:col-span-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-none lg:aspect-[3/4]">
              <Photo src={images.redLightPortrait} alt="A guest lit in red light outside the club" priority sizes="(min-width:1024px) 30vw, 100vw" />
              <p className="absolute bottom-4 left-4 right-4 font-serif text-lg italic">“Cover star: Saturday, 2:14am.”</p>
            </div>
          </div>
        </div>
        <p className="mt-6 max-w-2xl text-lg text-fog">
          Event photography, our rooms, the DJs and the people who make the night. Tap any image to view it full-screen.
        </p>
        <p className="mt-2 text-xs text-mist">Stock photography (Unsplash) shown for demonstration. Replace with your own in data/gallery.ts.</p>
      </section>

      <div className="sticky top-[4.5rem] z-30 mt-10 border-y border-line bg-paper/85 backdrop-blur-xl">
        <div className="container-lux no-scrollbar flex gap-2 overflow-x-auto py-3" role="toolbar" aria-label="Filter gallery">
          {(["All", ...GALLERY_CATEGORIES] as const).map((c) => {
            const count = c === "All" ? gallery.length : gallery.filter((g) => g.category === c).length;
            return (
              <button
                key={c}
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={cn(
                  "h-10 shrink-0 rounded-none border px-4 text-sm font-medium transition",
                  cat === c ? "border-klein bg-klein text-paper" : "border-line text-fog hover:border-klein/50 hover:text-fg",
                )}
              >
                {c} <span className="ml-1 text-xs opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section className="container-lux py-10" aria-label={`${cat} photos`}>
        <Gallery key={cat} items={items} />
      </section>

      <section className="container-lux pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-none border border-line bg-gradient-to-r from-bone to-stone p-8 sm:flex-row sm:items-center sm:p-12">
          <div>
            <p className="font-display text-3xl font-medium tracking-tight">Spotted yourself?</p>
            <p className="mt-2 text-mist">Tag {social.instagram.handle} to be featured in the next issue.</p>
          </div>
          <ButtonLink href={social.instagram.url} external variant="light">
            <InstagramIcon className="size-5" /> Follow on Instagram
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
