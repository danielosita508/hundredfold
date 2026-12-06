"use client";

import React, { useRef, useCallback } from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
  type HTMLMotionProps,
  type Transition,
} from "motion/react";

const MASKED_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface MaskedHeadingProps {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";
  className?: string;
  containerClassName?: string;
  delay?: number;
  duration?: number;
  animate?: boolean;
}

/**
 * Clips heading content inside an overflow-hidden mask and animates
 * y: "100%" -> "0%" with cubic-bezier [0.22, 1, 0.36, 1].
 */
export function MaskedHeading({
  children,
  as: Component = "h2",
  className = "",
  containerClassName = "",
  delay = 0,
  duration = 0.75,
  animate = false,
}: MaskedHeadingProps) {
  const maskRef = useRef<HTMLSpanElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(maskRef, { once: true, amount: 0.25 });

  const transition: Transition = {
    duration: shouldReduceMotion ? 0 : duration,
    delay: shouldReduceMotion ? 0 : delay,
    ease: MASKED_EASE,
  };

  const isVisible = Boolean(animate || isInView || shouldReduceMotion);

  return (
    <Component className={`block ${containerClassName}`}>
      <span
        ref={maskRef}
        className="overflow-hidden block pb-[0.08em] -mb-[0.08em]"
      >
        <motion.span
          initial={
            shouldReduceMotion ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }
          }
          animate={
            isVisible ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }
          }
          transition={transition}
          className={`block will-change-transform ${className}`}
        >
          {children}
        </motion.span>
      </span>
    </Component>
  );
}

export interface CinematicHeroWrapperProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Applies a curtain scroll transition to hero sections by scaling from 1 to 0.94
 * and softening opacity as the user scrolls past.
 */
export function CinematicHeroWrapper({
  children,
  className = "",
}: CinematicHeroWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.88, 0.35]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : { scale, opacity, transformOrigin: "center top" }
        }
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

export interface Tilt3DCardProps extends Omit<HTMLMotionProps<"div">, "style"> {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  maxTilt?: number;
  sheen?: boolean;
  sheenColor?: string;
}

/**
 * Interactive 3D tilt card driven by MotionValues & Springs (up to 6deg on X/Y)
 * inside perspective: 1000 with an emerald cursor-following radial sheen.
 */
export function Tilt3DCard({
  children,
  className = "",
  containerClassName = "",
  maxTilt = 6,
  sheen = true,
  sheenColor = "rgba(16, 185, 129, 0.16)",
  ...rest
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawSheenOpacity = useMotionValue(0);

  const sheenX = useMotionValue(0);
  const sheenY = useMotionValue(0);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.5 };
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);
  const sheenOpacity = useSpring(rawSheenOpacity, {
    stiffness: 200,
    damping: 26,
  });

  const sheenBackground = useMotionTemplate`radial-gradient(circle 260px at ${sheenX}px ${sheenY}px, ${sheenColor}, transparent 80%)`;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (shouldReduceMotion || !cardRef.current) return;

      const rect = cardRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const normalizedX = x / rect.width - 0.5;
      const normalizedY = y / rect.height - 0.5;

      rawRotateX.set(-normalizedY * maxTilt * 2);
      rawRotateY.set(normalizedX * maxTilt * 2);

      sheenX.set(x);
      sheenY.set(y);
    },
    [maxTilt, rawRotateX, rawRotateY, sheenX, sheenY, shouldReduceMotion]
  );

  const handleMouseEnter = useCallback(() => {
    if (shouldReduceMotion) return;
    rawSheenOpacity.set(1);
  }, [rawSheenOpacity, shouldReduceMotion]);

  const handleMouseLeave = useCallback(() => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawSheenOpacity.set(0);
  }, [rawRotateX, rawRotateY, rawSheenOpacity]);

  if (shouldReduceMotion) {
    return (
      <div className={`relative w-full ${containerClassName}`}>
        <div className={`relative overflow-hidden ${className}`}>{children}</div>
      </div>
    );
  }

  return (
    <div
      style={{ perspective: 1000 }}
      className={`relative w-full ${containerClassName}`}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={`relative overflow-hidden will-change-transform ${className}`}
        {...rest}
      >
        {children}

        {sheen && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30"
            style={{
              opacity: sheenOpacity,
              background: sheenBackground,
            }}
          />
        )}
      </motion.div>
    </div>
  );
}

export interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  range?: [string, string];
}

/**
 * Clips full-width images inside overflow-hidden and shifts the inner wrapper
 * vertically between -8% and 8% on scroll.
 */
export function ParallaxFrame({
  children,
  className = "",
  containerClassName = "",
  range = ["-8%", "8%"],
}: ParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], range);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${containerClassName}`}
    >
      <motion.div
        style={shouldReduceMotion ? undefined : { y, scale: 1.16 }}
        className={`relative w-full h-full will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}
