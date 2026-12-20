"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Clock, MapPin, Navigation } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatedWordmark } from "../Logo";
import { Countdown } from "../Countdown";
import { Newsletter } from "../Newsletter";
import { SoundFigure } from "../SoundFigure";
import { InstagramIcon, TikTokIcon } from "../icons/Social";
import { ButtonLink } from "../ui/Button";
import { SampleBadge } from "../ui/DemoNotice";
import { Photo } from "../ui/Photo";
import { Reveal, SplitReveal } from "../ui/Reveal";
import { social } from "@/config/social";
import { venue } from "@/config/venue";
import { artists } from "@/data/artists";
import { events, isPast, lowestPrice } from "@/data/events";
import { gallery, socialGrid } from "@/data/gallery";
import { images } from "@/data/images";
import { vipPackages } from "@/data/vip-packages";
import { useToday } from "@/lib/hooks";
import { dateParts, formatGBP } from "@/lib/utils";

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "20%"]);
  const today = useToday();
  const next = events.filter((e) => !isPast(e, today) && e.availability !== "sold-out").sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <section ref={ref} className="relative overflow-hidden border-b border-fg pt-14" aria-label="Welcome">
      {/* Meta row */}
      <div className="grid grid-cols-2 border-b border-fg font-mono text-[11px] uppercase md:grid-cols-4">
        <div className="col-span-2 flex items-center border-r border-fg px-4 py-3 md:col-span-1 sm:px-6">
          <AnimatedWordmark />
        </div>
        <p className="border-r border-fg px-4 py-3 sm:px-6"><span className="text-mist">Est.</span> 2026 · {venue.city}</p>
        <p className="px-4 py-3 sm:px-6 md:border-r md:border-fg"><span className="text-mist">Hours</span> Thu–Sat 22:00–05:00</p>
        <p className="hidden px-6 py-3 md:block"><span className="text-mist">Entry</span> {venue.policies.minimumAge}+ · Photo ID</p>
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="relative z-10 flex flex-col justify-between px-4 pt-8 pb-10 sm:px-6 lg:col-span-8 lg:border-r lg:border-fg">
          <h1 className="display-xl !text-[clamp(2.75rem,9vw,10.5rem)]">
            <SplitReveal text="Where the" delay={0.3} />
            <span className="block"><SplitReveal text="night comes" delay={0.45} /></span>
            <span className="block text-klein"><SplitReveal text="alive." delay={0.6} /></span>
          </h1>
          <Reveal delay={0.8} className="mt-10 grid gap-8 md:grid-cols-2 md:items-end">
            <p className="max-w-md text-lg leading-relaxed">{venue.shortDescription}</p>
            <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
              <ButtonLink href="/vip#book" size="lg">Book a Table <ArrowRight className="size-4" aria-hidden /></ButtonLink>
              <ButtonLink href="/events" variant="outline" size="lg">Explore Events</ButtonLink>
            </div>
          </Reveal>
        </div>

        <div className="relative min-h-[26rem] overflow-hidden border-t border-fg lg:col-span-4 lg:border-t-0">
          <motion.div className="absolute inset-0 scale-110" style={{ y }}>
            <Photo src={images.heroCrowd} alt="A packed dancefloor facing a stage washed in light" priority tint="deep" />
          </motion.div>
          <p className="absolute left-4 top-4 bg-paper px-2 py-1 font-mono text-[10px] uppercase">Fig. A — Main room, 02:14</p>
          {next && (
            <Link href={`/events/${next.slug}`} className="group absolute inset-x-4 bottom-4 block bg-fg p-5 text-paper shadow-[6px_6px_0_0_#1f3bff] transition hover:-translate-y-1">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase">
                <span className="flex items-center gap-2"><span className="size-2 animate-pulse-soft bg-klein" aria-hidden /> Next up · {dateParts(next.date).weekday}</span>
                <ArrowUpRight className="size-4 transition group-hover:rotate-45" aria-hidden />
              </div>
              <p className="mt-3 font-display text-5xl uppercase leading-none">{next.title}</p>
              <p className="mt-1 text-sm text-paper/70">{next.subtitle}</p>
              <Countdown date={next.date} time={next.doors} compact className="mt-4 [&>div]:border-paper/30 [&>div]:bg-transparent [&_span:last-child]:text-paper/60" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const today = useToday();
  const up = events.filter((e) => !isPast(e, today)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const items = up.map((e) => `${dateParts(e.date).day} ${dateParts(e.date).month} — ${e.title} — ${e.doors}→${e.close}`);
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-b border-fg bg-klein py-3 text-paper" aria-hidden>
      <div className="flex w-max animate-marquee gap-10 motion-reduce:animate-none">
        {[...row, ...row].map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap font-mono text-sm uppercase">
            {t}<span>///</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Upcoming() {
  const today = useToday();
  const list = events.filter((e) => !isPast(e, today)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 7);
  const [hover, setHover] = useState<string | null>(null);
  const hovered = list.find((e) => e.slug === hover);

  return (
    <section id="tonight" className="border-b border-fg" aria-labelledby="index-title">
      <div className="flex flex-col gap-4 border-b border-fg px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
        <h2 id="index-title" className="display-lg"><SplitReveal text="Index of nights" /></h2>
        <div className="flex items-center gap-4">
          <SampleBadge>Sample line-ups</SampleBadge>
          <Link href="/events" className="group inline-flex items-center gap-2 font-mono text-xs uppercase text-klein hover:text-fg">
            Full programme <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="relative" onMouseLeave={() => setHover(null)}>
        <div className="hidden grid-cols-[4rem_7rem_1fr_14rem_7rem_3rem] border-b border-fg px-6 py-2 font-mono text-[11px] uppercase text-mist md:grid">
          <span>No.</span><span>Date</span><span>Night</span><span>Sound</span><span className="text-right">From</span><span />
        </div>
        <ol>
          {list.map((e, i) => {
            const d = dateParts(e.date);
            return (
              <li key={e.slug} onMouseEnter={() => setHover(e.slug)} className="border-b border-fg">
                <Link
                  href={`/events/${e.slug}`}
                  className="group grid grid-cols-[3rem_1fr_auto] items-center gap-x-4 px-4 py-4 transition-colors hover:bg-fg hover:text-paper sm:px-6 md:grid-cols-[4rem_7rem_1fr_14rem_7rem_3rem] md:py-5"
                >
                  <span className="font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
                  <span className="hidden font-mono text-sm uppercase md:block">{d.day} {d.month}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-3xl uppercase leading-none sm:text-5xl">{e.title}</span>
                    <span className="mt-1 block truncate font-mono text-[11px] uppercase text-mist group-hover:text-paper/60 md:hidden">{d.day} {d.month} · {e.genres[0]}</span>
                  </span>
                  <span className="hidden truncate font-mono text-xs uppercase md:block">{e.genres.join(" / ")}</span>
                  <span className="hidden text-right font-mono text-sm md:block">
                    {e.availability === "sold-out" ? <span className="bg-red px-1.5 py-0.5 text-paper">Sold out</span> : formatGBP(lowestPrice(e))}
                  </span>
                  <ArrowUpRight className="size-5 justify-self-end transition group-hover:rotate-45 group-hover:text-klein" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ol>
        {/* Cursor-side preview image (desktop) */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              key={hovered.slug}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-none absolute right-24 top-1/2 z-20 hidden aspect-[4/5] w-64 -translate-y-1/2 border border-fg shadow-[6px_6px_0_0_#1f3bff] xl:block"
            >
              <Photo src={hovered.image} alt="" sizes="16rem" tint="deep" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function SoundSection() {
  return (
    <section className="grid border-b border-fg lg:grid-cols-12" aria-labelledby="sound-title">
      <div className="relative min-h-[24rem] border-b border-fg lg:col-span-7 lg:border-b-0 lg:border-r">
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(rgb(13_13_13/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(13_13_13/0.06)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <SoundFigure className="absolute inset-6 sm:inset-10" />
        <p className="absolute left-4 top-4 font-mono text-[10px] uppercase">Fig. 01 — Turntable</p>
        <p className="absolute bottom-4 right-4 font-mono text-[10px] uppercase text-mist">Move your cursor</p>
      </div>
      <div className="flex flex-col justify-between px-4 py-10 sm:px-6 lg:col-span-5">
        <div>
          <p className="label text-klein">The system</p>
          <h2 id="sound-title" className="display-lg mt-4"><SplitReveal text="Built around the sound." /></h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-fog">
            Before there was a bar or a booth, there was the speaker plan. Every surface in the main room was chosen for
            how it sounds — the dancefloor sits in the sweet spot.
          </p>
        </div>
        <dl className="mt-10 border-t border-fg font-mono text-xs uppercase">
          {[
            ["Main room", "Point-source rig, tuned to the room"],
            ["Booth", "Turntables, CDJs, rotary mixer"],
            ["Light", "Strobes, haze, programmed live"],
            ["Ears", "Free ear plugs at the cloakroom"],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7rem_1fr] border-b border-fg py-3">
              <dt className="text-mist">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 font-mono text-[10px] uppercase text-mist">Sample spec — edit in HomeView.tsx</p>
      </div>
    </section>
  );
}

function Residents() {
  const residents = artists.filter((a) => a.type === "resident");
  return (
    <section className="border-b border-fg" aria-labelledby="residents-title">
      <div className="flex flex-col gap-4 border-b border-fg px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
        <h2 id="residents-title" className="display-lg"><SplitReveal text="Residents" /></h2>
        <div className="flex items-center gap-4">
          <SampleBadge>Fictional demo profiles</SampleBadge>
          <ButtonLink href="/djs" variant="outline" size="sm">All artists</ButtonLink>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {residents.map((a, i) => (
          <Link key={a.slug} href={`/djs?artist=${a.slug}`} className="group relative border-b border-r border-fg lg:border-b-0 [&:nth-child(4)]:border-r-0">
            <div className="relative aspect-[3/4] overflow-hidden">
              <Photo src={a.image} alt={`${a.name} (stock photo)`} sizes="(min-width:1024px) 25vw, 50vw" tint="soft" imgClassName="transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-klein opacity-0 mix-blend-screen transition-opacity duration-500 group-hover:opacity-80" />
            </div>
            <div className="flex items-end justify-between gap-3 border-t border-fg p-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase text-mist">R{i + 1} · {a.genres.join(" / ")}</p>
                <p className="truncate font-display text-3xl uppercase leading-none sm:text-4xl">{a.name}</p>
              </div>
              <ArrowUpRight className="size-5 shrink-0 transition group-hover:rotate-45 group-hover:text-klein" aria-hidden />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function VipPreview() {
  return (
    <section className="border-b border-fg bg-fg text-paper" aria-labelledby="vip-title">
      <div className="grid lg:grid-cols-12">
        <div className="flex flex-col justify-between overflow-hidden border-b border-paper/25 px-4 py-12 sm:px-6 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div>
            <p className="label text-paper/60">VIP & table bookings</p>
            <h2 id="vip-title" className="mt-4 font-display text-[clamp(4.5rem,9vw,8.5rem)] uppercase leading-[0.82]">Tables</h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/75">
              Bottle service, a host, fast-track entry and your own corner of the room. Birthdays, celebrations and
              corporate nights in {venue.city}.
            </p>
          </div>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/vip#book" size="lg" className="shadow-[4px_4px_0_0_#ecebe6]">Enquire now</ButtonLink>
            <ButtonLink href="/vip" variant="outline" size="lg" className="border-paper text-paper hover:bg-paper hover:text-fg">Packages</ButtonLink>
          </div>
        </div>
        <ul className="grid sm:grid-cols-2 lg:col-span-7">
          {vipPackages.map((p, i) => (
            <li key={p.id} className="border-b border-paper/25 sm:[&:nth-child(odd)]:border-r">
              <Link href="/vip#packages" className="group flex h-full flex-col justify-between gap-8 p-6 transition-colors hover:bg-klein">
                <div className="flex items-start justify-between font-mono text-xs uppercase">
                  <span>{String(i + 1).padStart(2, "0")} / {p.tier}</span>
                  <ArrowUpRight className="size-4 transition group-hover:rotate-45" aria-hidden />
                </div>
                <div>
                  <p className="font-display text-4xl uppercase leading-none">{p.name}</p>
                  <p className="mt-2 font-mono text-xs uppercase text-paper/60">{p.capacity}</p>
                  <p className="mt-4 font-mono text-sm uppercase">Min. spend <span className="font-display text-3xl">{formatGBP(p.minSpend)}</span></p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <p className="border-t border-paper/25 px-4 py-3 font-mono text-[10px] uppercase text-paper/50 sm:px-6">Sample minimum spends — confirm with the venue.</p>
    </section>
  );
}

function GalleryStrip() {
  const strip = gallery.slice(0, 8);
  return (
    <section className="py-24 sm:py-32" aria-labelledby="gallery-title">
      <div className="container-lux flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="gallery-title" className="display-lg">
          <SplitReveal text="Last weekend," />
          <span className="block font-serif font-normal italic text-klein"><SplitReveal text="in pictures." delay={0.15} /></span>
        </h2>
        <ButtonLink href="/gallery" variant="outline">Open the gallery</ButtonLink>
      </div>
      <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[max(1.25rem,calc((100vw-88rem)/2+3rem))] pb-4">
        {strip.map((g, i) => (
          <Link
            key={g.id}
            href="/gallery"
            className={`group relative shrink-0 snap-start overflow-hidden rounded-none ${i % 3 === 0 ? "w-[78vw] sm:w-[28rem]" : "w-[62vw] sm:w-[20rem]"} aspect-[3/4]`}
          >
            <Photo src={g.src} alt={g.alt} sizes="(min-width:640px) 28rem, 78vw" imgClassName="transition-transform duration-[1.4s] ease-lux group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-paper/80 via-transparent" />
            <p className="absolute bottom-4 left-4 font-serif text-lg italic">{g.caption}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function SocialSection() {
  return (
    <section className="container-lux pb-24 sm:pb-32" aria-labelledby="social-title">
      <div className="overflow-hidden rounded-none border border-line bg-gradient-to-br from-bone via-stone to-paper">
        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:p-14">
          <div className="lg:col-span-5">
            <p className="label text-klein">Follow the night</p>
            <h2 id="social-title" className="display-md mt-4">See it before you hear it.</h2>
            <p className="mt-4 max-w-md leading-relaxed text-mist">
              Line-up drops, presale codes and the 4am moments — first on Instagram and TikTok.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <ButtonLink href={social.instagram.url} external variant="light">
                <InstagramIcon className="size-5" /> {social.instagram.handle}
              </ButtonLink>
              <ButtonLink href={social.tiktok.url} external variant="outline">
                <TikTokIcon className="size-5" /> {social.tiktok.handle}
              </ButtonLink>
            </div>
            <p className="mt-6 text-xs text-mist">Static, editable gallery — not a live feed.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:col-span-7">
            {socialGrid.map((s, i) => (
              <a
                key={s.src}
                href={social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-none sm:rounded-none"
                aria-label={`View on Instagram: ${s.alt}`}
              >
                <Photo src={s.src} alt={s.alt} sizes="(min-width:1024px) 18vw, 32vw" imgClassName="transition-transform duration-700 group-hover:scale-110" />
                <span className="absolute inset-0 grid place-items-center bg-klein/60 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  {i % 2 ? <TikTokIcon className="size-7" /> : <InstagramIcon className="size-7" />}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function VisitSection() {
  return (
    <section className="border-t border-line bg-sand" aria-labelledby="visit-title">
      <div className="container-lux grid gap-14 py-24 sm:py-32 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="label text-klein">Newsletter</p>
          <h2 className="display-md mt-4 max-w-lg">Get on the list before the list exists.</h2>
          <p className="mt-4 max-w-md leading-relaxed text-mist">
            Presale access, secret line-ups and birthday perks. One email a week, tops.
          </p>
          <Newsletter className="mt-8 max-w-lg" />
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <h2 id="visit-title" className="label text-klein">Find us</h2>
          <address className="mt-4 font-display text-3xl font-medium not-italic leading-tight tracking-tight">
            {venue.address.line1}
            <br />
            {venue.address.line2}, {venue.address.city}
            <br />
            <span className="text-mist">{venue.address.postcode}</span>
          </address>
          <ul className="mt-8 divide-y divide-line border-y border-line text-sm">
            {venue.openingHours.map((d) => (
              <li key={d.day} className="flex justify-between gap-4 py-2.5">
                <span className="text-mist">{d.day}</span>
                <span className={d.hours === "Closed" ? "text-mist/60" : "tabular-nums"}>{d.hours}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={venue.directionsUrl} external>
              <Navigation className="size-4" aria-hidden /> Directions
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline">
              <MapPin className="size-4" aria-hidden /> Transport & parking
            </ButtonLink>
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs text-mist">
            <Clock className="size-3.5" aria-hidden /> Sample address and hours — edit in config/venue.ts
          </p>
        </div>
      </div>
    </section>
  );
}

export function HomeView() {
  return (
    <>
      <Hero />
      <Marquee />
      <Upcoming />
      <SoundSection />
      <Residents />
      <VipPreview />
      <GalleryStrip />
      <SocialSection />
      <VisitSection />
    </>
  );
}

