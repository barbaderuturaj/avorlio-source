"use client";

import React, { useState } from "react";
import Image from "next/image";

export type HvacVisualVariant =
  | "hero-condenser"
  | "equipment"
  | "technician"
  | "technician-detail"
  | "thermostat"
  | "suburban-home"
  | "homeowner"
  | "homeowner-moment";

interface HvacVisualProps {
  variant: HvacVisualVariant;
  className?: string;
  externalSrc?: string;
  alt?: string;
  priority?: boolean;
}

const VARIANT_ASSETS: Record<HvacVisualVariant, { src: string; alt: string }> = {
  "hero-condenser": {
    src: "/marketing/hvac/equipment.webp",
    alt: "Residential outdoor HVAC equipment beside an American home",
  },
  equipment: {
    src: "/marketing/hvac/equipment.webp",
    alt: "Residential outdoor HVAC equipment beside an American home",
  },
  technician: {
    src: "/marketing/hvac/technician.webp",
    alt: "Residential HVAC technician preparing for a service visit",
  },
  "technician-detail": {
    src: "/marketing/hvac/technician-detail.webp",
    alt: "Residential HVAC technician preparing for a service visit",
  },
  thermostat: {
    src: "/marketing/hvac/equipment.webp",
    alt: "Residential HVAC climate system controls",
  },
  "suburban-home": {
    src: "/marketing/hvac/american-home.webp",
    alt: "Residential outdoor HVAC equipment beside an American home",
  },
  homeowner: {
    src: "/marketing/hvac/homeowner.webp",
    alt: "Homeowner speaking with an HVAC technician",
  },
  "homeowner-moment": {
    src: "/marketing/hvac/homeowner-moment.webp",
    alt: "Homeowner speaking with an HVAC technician",
  },
};

/**
 * Editorial, high-credibility visual system for American residential HVAC.
 * Maps to optimized production assets while rendering an impeccably detailed
 * vector/architectural fallback if static files fail to load.
 */
export function HvacVisualAsset({
  variant,
  className = "",
  externalSrc,
  alt,
  priority = false,
}: HvacVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const assetInfo = VARIANT_ASSETS[variant];
  const resolvedSrc = externalSrc || assetInfo?.src;
  const resolvedAlt = alt || assetInfo?.alt || "Residential HVAC system";

  if (resolvedSrc && !imgFailed) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={resolvedSrc}
          alt={resolvedAlt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-center"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  // Fallback vector / architectural renders
  if (variant === "hero-condenser") {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1218] p-6 shadow-2xl ${className}`}
        aria-label="Residential Inverter Heat Pump & Outdoor Condenser System"
      >
        {/* Subtle grid background simulating architectural blueprints */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(#ffffff 1px, transparent 1px), linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Ambient atmospheric glow */}
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#C4B5A5]/10 blur-3xl pointer-events-none" />

        {/* Header telemetry */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-xs uppercase tracking-wider text-[#F7F5F0]">
              Equipment Spec · Residential Split System
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#9DA3AE]">
            Residential HVAC Equipment
          </span>
        </div>

        {/* Architectural Condenser Unit Diagram */}
        <div className="relative z-10 my-6 flex items-center justify-center py-6">
          <svg
            className="w-full max-w-[340px] drop-shadow-xl"
            viewBox="0 0 320 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Concrete Pad */}
            <rect x="30" y="195" width="260" height="15" rx="4" fill="#202632" stroke="#ffffff" strokeOpacity="0.1" />
            
            {/* Main Condenser Cabinet */}
            <rect x="55" y="45" width="210" height="150" rx="10" fill="#141A23" stroke="#ffffff" strokeOpacity="0.15" strokeWidth="1.5" />
            
            {/* Top Fan Grille Housing */}
            <rect x="75" y="30" width="170" height="15" rx="4" fill="#1C2430" stroke="#ffffff" strokeOpacity="0.2" />
            
            {/* Top Fan Blades Indicator */}
            <circle cx="160" cy="38" r="5" fill="#10B981" />
            <path d="M140 38 L180 38" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
            
            {/* Protective Louver Slits (Coil protection) */}
            <g stroke="#ffffff" strokeOpacity="0.08" strokeWidth="2">
              <line x1="75" y1="65" x2="245" y2="65" />
              <line x1="75" y1="80" x2="245" y2="80" />
              <line x1="75" y1="95" x2="245" y2="95" />
              <line x1="75" y1="110" x2="245" y2="110" />
              <line x1="75" y1="125" x2="245" y2="125" />
              <line x1="75" y1="140" x2="245" y2="140" />
              <line x1="75" y1="155" x2="245" y2="155" />
              <line x1="75" y1="170" x2="245" y2="170" />
            </g>

            {/* Service Panel / Access Door on the right */}
            <rect x="200" y="60" width="55" height="120" rx="4" fill="#1A222D" stroke="#ffffff" strokeOpacity="0.1" />
            
            {/* Copper Line Set and Armaflex Insulation */}
            <path d="M255 150 Q 280 150 280 180 L 280 200" stroke="#C4B5A5" strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M245 160 Q 270 160 270 190 L 270 200" stroke="#374151" strokeWidth="8" strokeLinecap="round" fill="none" />

            {/* Status Indicator on Panel */}
            <circle cx="215" cy="80" r="3" fill="#10B981" />
            <rect x="225" y="78" width="22" height="4" rx="2" fill="#ffffff" fillOpacity="0.3" />
            
            <circle cx="215" cy="95" r="3" fill="#3B82F6" />
            <rect x="225" y="93" width="22" height="4" rx="2" fill="#ffffff" fillOpacity="0.3" />

            {/* Brand/Model Stamp */}
            <rect x="90" y="75" width="45" height="12" rx="2" fill="#ffffff" fillOpacity="0.05" />
            <text x="96" y="84" fill="#9DA3AE" fontSize="7" fontFamily="monospace">4.0 TON</text>
          </svg>
        </div>

        {/* Footer telemetry */}
        <div className="relative z-10 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-4 text-center">
          <div className="rounded-lg bg-white/[0.02] p-2 border border-white/[0.04]">
            <p className="font-mono text-[10px] text-[#9DA3AE]">COOLING INTENT</p>
            <p className="text-xs font-semibold text-[#F7F5F0] mt-0.5">Dual-Stage AC</p>
          </div>
          <div className="rounded-lg bg-white/[0.02] p-2 border border-white/[0.04]">
            <p className="font-mono text-[10px] text-[#9DA3AE]">SERVICE STATUS</p>
            <p className="text-xs font-semibold text-emerald-400 mt-0.5">Qualified Lead</p>
          </div>
          <div className="rounded-lg bg-white/[0.02] p-2 border border-white/[0.04]">
            <p className="font-mono text-[10px] text-[#9DA3AE]">CALENDAR</p>
            <p className="text-xs font-semibold text-[#F7F5F0] mt-0.5">Google Cal Sync</p>
          </div>
        </div>
      </div>
    );
  }

  // Fallback for thermostat / technician / home
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1218] p-6 shadow-xl ${className}`}
    >
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
        <span className="font-mono text-xs uppercase tracking-wider text-[#9DA3AE]">
          US Residential Service Call
        </span>
        <span className="font-mono text-[11px] text-emerald-400">Connected 24/7</span>
      </div>
      <div className="py-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-emerald-400">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <p className="mt-4 text-sm font-medium text-[#F7F5F0]">Residential HVAC Operations</p>
        <p className="mt-1 text-xs text-[#9DA3AE]">
          Configured for your service boundaries & service rates
        </p>
      </div>
    </div>
  );
}
