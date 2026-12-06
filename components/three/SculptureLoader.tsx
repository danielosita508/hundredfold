"use client";

import React from "react";
import dynamic from "next/dynamic";

function SculpturePlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full flex items-center justify-center"
    >
      <div className="w-44 h-44 md:w-56 md:h-56 rounded-full border border-[#2D6C00]/20 bg-gradient-to-br from-[#0A2F1B]/10 via-transparent to-[#D4AF37]/10" />
    </div>
  );
}

const InstitutionalSculpture = dynamic(
  () => import("./InstitutionalSculpture"),
  {
    ssr: false,
    loading: () => <SculpturePlaceholder />,
  }
);

export interface SculptureLoaderProps {
  className?: string;
}

/**
 * Client-only dynamic loader for InstitutionalSculpture inside a fixed-height
 * container to prevent SSR hydration mismatches and cumulative layout shift.
 */
export default function SculptureLoader({
  className = "",
}: SculptureLoaderProps) {
  return (
    <div
      className={`relative w-full h-[360px] md:h-[460px] overflow-hidden ${className}`}
    >
      <InstitutionalSculpture />
    </div>
  );
}
