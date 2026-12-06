"use client";

import React, { type ReactNode } from "react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { motion, useScroll, useSpring, useReducedMotion } from "motion/react";

export interface SmoothScrollProviderProps {
  children: ReactNode;
}

/**
 * Global Lenis smooth-scroll provider paired with a fixed 2px brand-green
 * top scroll progress bar. Respects prefers-reduced-motion.
 */
export default function SmoothScrollProvider({
  children,
}: SmoothScrollProviderProps) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });

  const lenisOptions = shouldReduceMotion
    ? { lerp: 1, duration: 0, smoothWheel: false }
    : { lerp: 0.08, duration: 1.2, smoothWheel: true };

  return (
    <ReactLenis root options={lenisOptions}>
      {!shouldReduceMotion && (
        <motion.div
          style={{ scaleX }}
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-[2px] bg-[#ABF67E] z-[9999] origin-left pointer-events-none will-change-transform"
        />
      )}
      {children}
    </ReactLenis>
  );
}
