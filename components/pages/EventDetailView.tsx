"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock, IdCard, MapPin, Music2, Shirt, Ticket } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { Accordion } from "../Accordion";
import { Countdown } from "../Countdown";
import { AvailabilityBadge, EventCard } from "../EventCard";
import { ShareButtons } from "../ShareButtons";
import { TicketSelector } from "../TicketSelector";
import { ButtonLink } from "../ui/Button";
import { SampleBadge } from "../ui/DemoNotice";
import { Photo } from "../ui/Photo";
import { Reveal } from "../ui/Reveal";
import { venue } from "@/config/venue";
import { getArtist } from "@/data/artists";
import { events, isPast, type ClubEvent } from "@/data/events";
import { useToday } from "@/lib/hooks";
import { dateParts, formatDate } from "@/lib/utils";

const TERMS = [
  { id: "age", title: "Age & ID", content: `Strictly ${venue.policies.minimumAge}+. Valid photo ID required: ${venue.policies.acceptedId.join(", ")}. Challenge 25 applies.` },
  { id: "entry", title: "Entry & last entry", content: `Last entry is ${venue.policies.lastEntry.toLowerCase()}. Tickets do not guarantee entry after this time. Searches are a condition of entry and management reserves the right to refuse admission.` },
  { id: "refunds", title: "Refunds", content: "Tickets are non-refundable unless the event is cancelled, rescheduled or materially changed, in which case face value and fees are refunded. Your statutory rights are unaffected." },
  { id: "transfer", title: "Name changes & resale", content: "Free name changes up to 24 hours before doors. Resale above face value is not permitted and tickets bought from unofficial resellers may be refused." },
  { id: "fees", title: "Booking fees", content: "The booking fee is shown before you reserve and included in the total. There are no hidden charges at checkout." },
];

function Hero({ event, past }: { event: ClubEvent; past: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "16%"]);
  const d = dateParts(event.date);
  const mm = String(new Date(event.date + "T00:00:00").getMonth() + 1).padStart(2, "0");

  return (
    <section ref={ref} className="border-b border-fg pt-14">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-fg px-4 py-3 font-mono text-[11px] uppercase sm:px-6">
        <Link href="/events" className="group inline-flex items-center gap-2 hover:text-klein">
          <ArrowLeft className="size-4 transition group-hover:-translate-x-1" aria-hidden /> Index
        </Link>
        <span className="text-mist">/ {event.category}</span>
        <AvailabilityBadge event={event} past={past} />
        <SampleBadge>Sample event</SampleBadge>
      </div>

      <div className="grid lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] as const }}
          className="px-4 pt-8 pb-10 sm:px-6 lg:col-span-8 lg:border-r lg:border-fg"
        >
          <p className="font-display text-[clamp(5rem,16vw,13rem)] leading-[0.8] text-klein tabular-nums">
            {d.day}.{mm}
          </p>
          <h1 className="display-xl mt-4 text-balance">{event.title}</h1>
          <p className="mt-4 max-w-2xl font-mono text-sm uppercase">{event.subtitle}</p>
        </motion.div>
        <div className="relative min-h-[22rem] overflow-hidden border-t border-fg lg:col-span-4 lg:border-t-0">
          <motion.div className="absolute inset-0 scale-110" style={{ y }}>
            <Photo src={event.image} alt={event.imageAlt} priority tint="deep" />
          </motion.div>
          <p className="absolute left-4 top-4 bg-paper px-2 py-1 font-mono text-[10px] uppercase">Fig. — {event.title}</p>
        </div>
      </div>

      <dl className="grid grid-cols-2 border-t border-fg font-mono text-xs uppercase md:grid-cols-4">
        {[
          { Icon: CalendarDays, k: "Date", v: `${d.weekday} ${Number(d.day)} ${d.month} ${d.year}` },
          { Icon: Clock, k: "Doors", v: `${event.doors} → ${event.close}` },
          { Icon: Music2, k: "Sound", v: event.genres.join(" / ") },
          { Icon: IdCard, k: "Entry", v: `${venue.policies.minimumAge}+ · Photo ID` },
        ].map(({ Icon, k, v }, i) => (
          <div key={k} className={`border-fg px-4 py-4 sm:px-6 ${i < 3 ? "md:border-r" : ""} ${i % 2 === 0 ? "border-r md:border-r" : ""} ${i < 2 ? "border-b md:border-b-0" : ""}`}>
            <dt className="flex items-center gap-2 text-mist"><Icon className="size-3.5" aria-hidden />{k}</dt>
            <dd className="mt-1.5 text-sm">{v}</dd>
          </div>
        ))}
      </dl>

      {!past && event.availability !== "sold-out" && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-fg px-4 py-4 sm:px-6">
          {event.countdown ? <Countdown date={event.date} time={event.doors} compact /> : <span className="font-mono text-xs uppercase text-mist">Tickets on sale now</span>}
          <ButtonLink href="#tickets" size="lg"><Ticket className="size-4" aria-hidden /> Reserve tickets</ButtonLink>
        </div>
      )}
    </section>
  );
}

export function EventDetailView({ event }: { event: ClubEvent }) {
  const today = useToday();
  const past = isPast(event, today);
  const similar = events
    .filter((e) => e.slug !== event.slug && !isPast(e, today))
    .map((e) => ({ e, score: e.genres.filter((g) => event.genres.includes(g)).length + (e.category === event.category ? 1 : 0) }))
    .sort((a, b) => b.score - a.score || a.e.date.localeCompare(b.e.date))
    .slice(0, 3)
    .map((x) => x.e);

  return (
    <>
      <Hero event={event} past={past} />

      <div className="container-lux grid gap-14 py-16 sm:py-24 lg:grid-cols-12 lg:gap-16">
        {/* Tickets: first on mobile, sticky sidebar on desktop */}
        <aside id="tickets" className="order-1 lg:order-2 lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h2 className="display-md">Reserve</h2>
              <span className="text-xs text-mist">Prices in GBP</span>
            </div>
            {past ? (
              <div className="rounded-none border border-line bg-sand p-6">
                <p className="font-display text-2xl font-medium">This night has been and gone.</p>
                <p className="mt-2 text-mist">Relive it in the gallery, or catch the next one.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink href="/gallery">View gallery</ButtonLink>
                  <ButtonLink href="/events" variant="outline">Upcoming events</ButtonLink>
                </div>
              </div>
            ) : event.availability === "sold-out" ? (
              <div className="rounded-none border border-red/30 bg-red/[0.05] p-6">
                <p className="font-display text-2xl font-medium">Sold out</p>
                <p className="mt-2 text-mist">Join the guest list to hear first about returned tickets and the next date.</p>
                <ButtonLink href={`/guest-list?event=${event.slug}`} className="mt-6">Join the guest list</ButtonLink>
              </div>
            ) : (
              <TicketSelector event={event} />
            )}
          </div>
        </aside>

        <div className="order-2 space-y-20 lg:order-1 lg:col-span-7">
          <Reveal as="section" aria-labelledby="about-night">
            <h2 id="about-night" className="label text-klein">The night</h2>
            <div className="mt-5 space-y-5">
              {event.description.map((p, i) => (
                <p key={i} className={i === 0 ? "font-display text-2xl font-semibold leading-snug tracking-tight sm:text-3xl" : "text-lg leading-relaxed text-mist"}>
                  {p}
                </p>
              ))}
            </div>
            <ShareButtons title={`${event.title} at ${venue.name}`} text={event.subtitle} className="mt-8" />
          </Reveal>

          <Reveal as="section" aria-labelledby="lineup">
            <div className="flex items-end justify-between gap-4">
              <h2 id="lineup" className="label text-klein">Line-up & set times</h2>
              <SampleBadge>Fictional artists</SampleBadge>
            </div>
            <ol className="mt-6 border-t border-line">
              {event.lineup.map((slot, i) => {
                const artist = slot.artistSlug ? getArtist(slot.artistSlug) : undefined;
                return (
                  <li key={i} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-b border-line py-5 sm:grid-cols-[8.5rem_1fr_auto]">
                    <span className="order-2 whitespace-nowrap text-sm tabular-nums text-mist sm:order-1">{slot.time}</span>
                    <div className="order-1 min-w-0 sm:order-2">
                      <p className="flex items-center gap-2">
                        {slot.headliner && <span className="size-2 shrink-0 rounded-full bg-klein" aria-label="Headliner" />}
                        <span className={slot.headliner ? "font-display text-2xl font-medium tracking-tight sm:text-3xl" : "font-display text-xl font-semibold"}>
                          {slot.name}
                        </span>
                      </p>
                      {artist && <p className="mt-0.5 truncate text-sm text-mist">{artist.tagline}</p>}
                    </div>
                    <div className="order-3 col-span-2 flex items-center gap-3 sm:col-span-1">
                      <span className="rounded-none border border-line px-3 py-1 text-xs text-fog">{slot.room}</span>
                      {artist && (
                        <Link href={`/djs?artist=${artist.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-klein hover:text-fg" aria-label={`About ${artist.name}`}>
                          Profile <ArrowUpRight className="size-3.5" aria-hidden />
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Reveal>

          <Reveal as="section" aria-labelledby="venue-info" className="grid gap-4 sm:grid-cols-2">
            <h2 id="venue-info" className="label text-klein sm:col-span-2">Before you go</h2>
            {[
              { Icon: MapPin, title: "Venue", body: `${venue.name}, ${venue.address.line1}, ${venue.address.line2}, ${venue.address.city} ${venue.address.postcode}`, link: { href: "/contact", label: "Directions & transport" } },
              { Icon: Shirt, title: "Dress code", body: event.dressCode ?? venue.policies.dressCode },
              { Icon: IdCard, title: "Entry", body: `${venue.policies.minimumAge}+ only. Bring valid photo ID. Last entry ${venue.policies.lastEntry.toLowerCase()}.` },
              { Icon: Music2, title: "Rooms & genres", body: `${Array.from(new Set(event.lineup.map((l) => l.room))).join(" · ")} — ${event.genres.join(", ")}` },
            ].map(({ Icon, title, body, link }) => (
              <div key={title} className="rounded-none border border-line bg-sand p-6">
                <Icon className="size-5 text-klein" aria-hidden />
                <p className="mt-4 font-semibold">{title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-mist">{body}</p>
                {link && (
                  <Link href={link.href} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-klein hover:text-fg">
                    {link.label} <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                )}
              </div>
            ))}
          </Reveal>

          <Reveal as="section" aria-labelledby="terms">
            <h2 id="terms" className="label text-klein">Ticket terms & conditions</h2>
            <Accordion className="mt-4" items={TERMS} />
            <p className="mt-4 text-sm text-mist">
              Full terms in our <Link href="/terms" className="text-klein underline underline-offset-4">Terms & Conditions</Link>.
            </p>
          </Reveal>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="border-t border-line bg-sand py-20 sm:py-28" aria-labelledby="similar">
          <div className="container-lux">
            <div className="flex items-end justify-between gap-4">
              <h2 id="similar" className="display-md">You might also like</h2>
              <Link href="/events" className="hidden font-semibold text-klein hover:text-fg sm:block">All events</Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((e, i) => (
                <Reveal key={e.slug} delay={i * 0.08}>
                  <EventCard event={e} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
