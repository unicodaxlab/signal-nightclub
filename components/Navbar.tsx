"use client";

/**
 * SIGNAL navigation
 * ---------------------------------------------------------------
 * • Top "control bar": logo, live status (open tonight / next open), live
 *   Manchester clock and a Tickets block.
 * • Desktop: a floating, magnifying icon dock at the bottom of the screen —
 *   structure adapted from 21st.dev "Floating Dock" (Aceternity UI),
 *   restyled in SIGNAL tokens.
 * • Mobile: a fixed bottom tab bar with a full-screen Klein-blue menu sheet.
 */

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, CalendarDays, Crown, Disc3, House, Images, Info, MapPin, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { Logo } from "./Logo";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./icons/Social";
import { social } from "@/config/social";
import { venue } from "@/config/venue";
import { useScrollLock } from "@/lib/hooks";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; Icon: ComponentType<{ className?: string }> };

export const NAV_LINKS: NavItem[] = [
  { href: "/", label: "Home", Icon: House },
  { href: "/events", label: "Events", Icon: CalendarDays },
  { href: "/vip", label: "VIP", Icon: Crown },
  { href: "/gallery", label: "Gallery", Icon: Images },
  { href: "/about", label: "About", Icon: Info },
  { href: "/djs", label: "DJs", Icon: Disc3 },
  { href: "/contact", label: "Contact", Icon: MapPin },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

/** Live clock + open/closed status, rendered only after mount (no hydration mismatch). */
function useStatus() {
  const [state, setState] = useState<{ time: string; status: string; open: boolean } | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
      const day = now.toLocaleDateString("en-GB", { weekday: "long", timeZone: "Europe/London" });
      const today = venue.openingHours.find((d) => d.day === day);
      const openToday = !!today && /\d/.test(today.hours);
      const next = venue.openingHours.find((d) => /\d/.test(d.hours));
      setState({
        time,
        open: openToday,
        status: openToday ? `Open tonight ${today!.hours.split("–")[0].trim()}` : `Closed · next ${next?.day.slice(0, 3)}`,
      });
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return state;
}

function DockIcon({ mouseX, item, active }: { mouseX: MotionValue<number>; item: NavItem; active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const distance = useTransform(mouseX, (val: number) => {
    const b = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - b.x - b.width / 2;
  });
  const size = useSpring(useTransform(distance, [-140, 0, 140], [44, 68, 44]), { mass: 0.1, stiffness: 160, damping: 13 });
  const iconSize = useSpring(useTransform(distance, [-140, 0, 140], [18, 28, 18]), { mass: 0.1, stiffness: 160, damping: 13 });
  const { Icon } = item;

  return (
    <Link href={item.href} aria-label={item.label} aria-current={active ? "page" : undefined} className="relative">
      <motion.div
        ref={ref}
        style={{ width: size, height: size }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "relative flex aspect-square items-center justify-center border transition-colors",
          active ? "border-klein bg-klein text-paper" : "border-fg bg-paper text-fg hover:bg-fg hover:text-paper",
        )}
      >
        <AnimatePresence>
          {hovered && (
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 2 }}
              className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-pre border border-fg bg-fg px-2 py-1 font-mono text-[11px] uppercase text-paper"
            >
              {item.label}
            </motion.span>
          )}
        </AnimatePresence>
        <motion.span style={{ width: iconSize, height: iconSize }} className="flex items-center justify-center">
          <Icon className="h-full w-full" />
        </motion.span>
      </motion.div>
    </Link>
  );
}

function DesktopDock({ pathname }: { pathname: string }) {
  const mouseX = useMotionValue(Infinity);
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-5 z-50 hidden justify-center lg:flex">
      <motion.div
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="flex h-[5.25rem] items-end gap-2.5 border border-fg bg-paper/90 px-3 pb-3 shadow-[6px_6px_0_0_#0d0d0d] backdrop-blur"
      >
        {NAV_LINKS.map((item) => (
          <DockIcon key={item.href} mouseX={mouseX} item={item} active={isActive(pathname, item.href)} />
        ))}
        <span aria-hidden className="mx-1 h-11 w-px self-end bg-fg/30" />
        <Link
          href="/vip#book"
          className="flex h-11 items-center gap-2 self-end bg-klein px-4 font-mono text-xs uppercase text-paper transition hover:bg-fg"
        >
          Book a table <ArrowUpRight className="size-4" aria-hidden />
        </Link>
      </motion.div>
    </nav>
  );
}

const MOBILE_TABS = NAV_LINKS.filter((l) => ["/", "/events", "/vip", "/djs"].includes(l.href));

export function Navbar() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const status = useStatus();
  useScrollLock(open);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a href="#main" className="sr-only z-[90] bg-klein px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>

      {/* Top control bar */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-fg bg-paper/90 backdrop-blur">
        <div className="flex h-14 items-stretch">
          <Link href="/" aria-label={`${venue.name} — home`} className="flex items-center border-r border-fg px-4 sm:px-6">
            <Logo />
          </Link>
          <div className="flex flex-1 items-center gap-6 overflow-hidden px-4 font-mono text-[11px] uppercase sm:px-6">
            <span className="flex items-center gap-2 whitespace-nowrap">
              <span className={cn("size-2", status?.open ? "animate-pulse-soft bg-klein" : "bg-mist")} aria-hidden />
              {status?.status ?? "Status"}
            </span>
            <span className="hidden whitespace-nowrap text-mist md:inline">
              {venue.address.line2}, {venue.city} · 53.48°N 2.24°W
            </span>
            <span className="ml-auto hidden whitespace-nowrap tabular-nums sm:inline" aria-label="Local time in Manchester">
              MCR {status?.time ?? "--:--"}
            </span>
          </div>
          <Link
            href="/events"
            className="hidden items-center gap-2 border-l border-fg bg-klein px-6 font-mono text-xs uppercase text-paper transition hover:bg-fg sm:flex"
          >
            Tickets <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </header>

      <DesktopDock pathname={pathname} />

      {/* Mobile bottom tab bar */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-50 border-t border-fg bg-paper lg:hidden">
        <ul className="grid grid-cols-5">
          {MOBILE_TABS.map(({ href, label, Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href} className="border-r border-fg/15">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-1 font-mono text-[10px] uppercase",
                    active ? "bg-klein text-paper" : "text-fg",
                  )}
                >
                  <Icon className="size-5" />
                  {label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className={cn(
                "flex h-16 w-full flex-col items-center justify-center gap-1 font-mono text-[10px] uppercase",
                open ? "bg-fg text-paper" : "text-fg",
              )}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
              {open ? "Close" : "Menu"}
            </button>
          </li>
        </ul>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-x-0 top-14 bottom-16 z-40 flex flex-col overflow-y-auto bg-klein text-paper lg:hidden"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            exit={{ clipPath: "inset(100% 0 0 0)" }}
            transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] as const }}
          >
            <nav aria-label="Mobile" className="flex flex-1 flex-col px-5 py-6">
              <ul>
                {[...NAV_LINKS, { href: "/faq", label: "FAQ", Icon: Info }, { href: "/guest-list", label: "Guest list", Icon: Info }].map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.04, duration: 0.4 }}
                    className="border-b border-paper/30"
                  >
                    <Link href={l.href} aria-current={isActive(pathname, l.href) ? "page" : undefined} className="flex items-baseline gap-4 py-2">
                      <span className="font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-display text-5xl uppercase leading-none">{l.label}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto flex items-center justify-between pt-8 font-mono text-xs uppercase">
                <span>{venue.policies.minimumAge}+ · Photo ID</span>
                <div className="flex gap-2">
                  {[
                    { href: social.instagram.url, Icon: InstagramIcon, label: "Instagram" },
                    { href: social.tiktok.url, Icon: TikTokIcon, label: "TikTok" },
                    { href: social.facebook.url, Icon: FacebookIcon, label: "Facebook" },
                  ].map(({ href, Icon, label }) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${venue.name} on ${label}`} className="grid size-11 place-items-center border border-paper">
                      <Icon className="size-4" />
                    </a>
                  ))}
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
