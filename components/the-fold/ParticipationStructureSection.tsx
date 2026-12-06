"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

const PRO_MAX_EASE = [0.16, 1, 0.3, 1] as const;
const MAX_VISIBLE_DOTS = 20;

interface ParticipationUnit {
  structure: string;
  participants: string;
  count: number;
}

const PARTICIPATION_UNITS: ParticipationUnit[] = [
  { structure: "Unit 10", participants: "10 Members", count: 10 },
  { structure: "Unit 20", participants: "20 Members", count: 20 },
  { structure: "Unit 50", participants: "50 Members", count: 50 },
  { structure: "Unit 60", participants: "60 Members", count: 60 },
  { structure: "Unit 100", participants: "100 Members", count: 100 },
];

interface LeafPhotoConfig {
  src: string;
  alt: string;
  width: number;
  height: number;
  aspectClass: string;
  objectPosition: string;
  desktopLayoutClass: string;
  sizes: string;
}

const EVENT_LEAF_PHOTOS: LeafPhotoConfig[] = [
  {
    src: "/images/fold_event_learn.webp",
    alt: "Hundredfold speaker presenting at the 2026 Investors Meet and Greet",
    width: 1200,
    height: 799,
    aspectClass: "aspect-[4/5]",
    objectPosition: "object-[45%_20%]",
    desktopLayoutClass: "lg:w-[58%] lg:mr-auto lg:z-10",
    sizes: "(max-width: 1024px) 65vw, 760px",
  },
  {
    src: "/images/fold_syndicate_framework_v2.webp",
    alt: "Hundredfold members collaborating and reviewing digital onboarding at the Investors Meet and Greet",
    width: 1200,
    height: 812,
    aspectClass: "aspect-[4/3]",
    objectPosition: "object-[50%_20%]",
    desktopLayoutClass: "lg:w-[72%] lg:ml-auto lg:-mt-14 lg:z-20",
    sizes: "(max-width: 1024px) 65vw, 760px",
  },
  {
    src: "/images/fold_event_grow.webp",
    alt: "Hundredfold leadership addressing community members at the 2026 event",
    width: 1200,
    height: 909,
    aspectClass: "aspect-[4/5]",
    objectPosition: "object-[44%_10%]",
    desktopLayoutClass: "lg:w-[56%] lg:ml-6 lg:-mt-14 lg:z-30",
    sizes: "(max-width: 1024px) 65vw, 760px",
  },
];

/**
 * Investment Participation Structure section on /the-fold.
 * Features a 3-photo leaf-shaped parallax collage and interactive dot-grid participation unit tiles.
 */
export default function ParticipationStructureSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [hasEntered, setHasEntered] = useState(false);
  const [hoveredUnit, setHoveredUnit] = useState<string | null>(null);
  const [tappedUnit, setTappedUnit] = useState<string | null>(null);

  // Trigger fade-in on first view only, with a viewport geometry check so rapid/mobile scrolls never stall at opacity 0
  useEffect(() => {
    if (shouldReduceMotion) {
      setHasEntered(true);
      return;
    }
    const el = sectionRef.current;
    if (!el || hasEntered) return;

    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        setHasEntered(true);
        return true;
      }
      return false;
    };

    if (checkVisible()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

    const onScroll = () => {
      if (checkVisible()) {
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [shouldReduceMotion, hasEntered]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const parallaxPhoto1 = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-10, 10]
  );
  const parallaxPhoto2 = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [8, -8]
  );
  const parallaxPhoto3 = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-5, 12]
  );
  const parallaxOffsets = [parallaxPhoto1, parallaxPhoto2, parallaxPhoto3];

  const isVisible = Boolean(shouldReduceMotion || hasEntered);

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-14 sm:py-18 px-6 lg:px-12"
    >
      <div className="max-w-[1240px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column (Desktop): Stacked, overlapping leaf-shaped event photos; Mobile: horizontal row */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-3 items-center lg:flex lg:flex-col lg:gap-0">
            {EVENT_LEAF_PHOTOS.map((photo, idx) => (
              <motion.div
                key={photo.src}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
                animate={
                  isVisible
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: shouldReduceMotion ? 0 : 14 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.65,
                  delay: shouldReduceMotion ? 0 : idx * 0.1,
                  ease: PRO_MAX_EASE,
                }}
                className={`w-full ${photo.desktopLayoutClass}`}
              >
                <motion.div
                  style={{ y: parallaxOffsets[idx] }}
                  className={`relative w-full ${photo.aspectClass} overflow-hidden rounded-tl-none rounded-br-none rounded-tr-[36px] rounded-bl-[36px] sm:rounded-tr-[64px] sm:rounded-bl-[64px] lg:rounded-tr-[96px] lg:rounded-bl-[96px] bg-[#0A2F1B] border-2 border-white shadow-xl will-change-transform`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    quality={100}
                    sizes={photo.sizes}
                    className={`w-full h-full object-cover ${photo.objectPosition} grayscale`}
                  />
                  {/* Soft deep-green edge tint matching Hundredfold brand */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "radial-gradient(ellipse at center, transparent 48%, rgba(10, 47, 27, 0.56) 100%)",
                    }}
                  />
                </motion.div>
              </motion.div>
            ))}
          </div>

          {/* Right Column: Narrative & Interactive Participation Unit Tiles */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
            animate={
              isVisible
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: shouldReduceMotion ? 0 : 18 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.55,
              ease: PRO_MAX_EASE,
            }}
            className="lg:col-span-7 space-y-7"
          >
            <div className="space-y-4">
              <div>
                <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#2D6C00] block">
                  THE FOLD
                </span>
                <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-[#00190A] tracking-tight mt-1">
                  Investment Participation Structure
                </h2>
              </div>

              <div className="space-y-3 text-sm sm:text-base text-[#424842] leading-relaxed font-normal">
                <p>
                  The Fold operates through structured investment participation
                  groups of varying sizes, bringing members together to mobilise
                  capital towards defined investment opportunities.
                </p>
                <p>
                  Each participation structure is determined by the capital
                  requirements, financial commitments and operational
                  considerations of the proposed investment.
                </p>
                <p>
                  Participation sizes are not restricted to specific industries
                  or business categories. Instead, each investment opportunity
                  determines the appropriate participation structure and capital
                  threshold.
                </p>
              </div>
            </div>

            {/* Participation Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              {PARTICIPATION_UNITS.map((unit, unitIndex) => {
                const isActive =
                  hoveredUnit === unit.structure ||
                  tappedUnit === unit.structure;
                const isTapped = tappedUnit === unit.structure;
                const visibleDots = Math.min(unit.count, MAX_VISIBLE_DOTS);
                const overflowCount =
                  unit.count > MAX_VISIBLE_DOTS
                    ? unit.count - MAX_VISIBLE_DOTS
                    : 0;
                const isLastOddTile =
                  unitIndex === PARTICIPATION_UNITS.length - 1 &&
                  PARTICIPATION_UNITS.length % 2 === 1;

                return (
                  <button
                    key={unit.structure}
                    type="button"
                    aria-pressed={isTapped}
                    aria-label={`${unit.structure}, ${unit.participants}`}
                    onMouseEnter={() => setHoveredUnit(unit.structure)}
                    onMouseLeave={() =>
                      setHoveredUnit((prev) =>
                        prev === unit.structure ? null : prev
                      )
                    }
                    onClick={() =>
                      setTappedUnit((prev) =>
                        prev === unit.structure ? null : unit.structure
                      )
                    }
                    className={`group text-left bg-white rounded-2xl p-5 border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6C00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E9FDFF] ${
                      isLastOddTile ? "sm:col-span-2" : ""
                    } ${
                      isActive
                        ? `${
                            shouldReduceMotion ? "" : "-translate-y-1"
                          } border-[#2D6C00]/60 shadow-lg`
                        : "border-[#DEF2F4] shadow-sm"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-heading text-lg font-semibold text-[#00190A] tracking-tight">
                        {unit.structure}
                      </span>
                      <span className="text-sm font-semibold text-[#2D6C00] tabular-nums">
                        {unit.participants}
                      </span>
                    </div>

                    <div
                      aria-hidden="true"
                      className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2"
                    >
                      <div className="grid grid-cols-10 gap-1.5 w-fit">
                        {Array.from({ length: visibleDots }).map((_, dotIdx) => (
                          <span
                            key={dotIdx}
                            style={{
                              transitionDelay:
                                isActive && !shouldReduceMotion
                                  ? `${dotIdx * 22}ms`
                                  : "0ms",
                            }}
                            className={`w-2 h-2 rounded-full transition-colors duration-150 ${
                              isActive
                                ? "bg-[#2D6C00] ring-1 ring-[#9BE564]/60"
                                : "bg-[#DEF2F4] ring-1 ring-[#2D6C00]/25"
                            }`}
                          />
                        ))}
                      </div>
                      {overflowCount > 0 && (
                        <span
                          style={{
                            transitionDelay:
                              isActive && !shouldReduceMotion
                                ? `${visibleDots * 22}ms`
                                : "0ms",
                          }}
                          className={`text-xs font-semibold tabular-nums transition-colors duration-150 ${
                            isActive ? "text-[#2D6C00]" : "text-[#424842]"
                          }`}
                        >
                          +{overflowCount}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
