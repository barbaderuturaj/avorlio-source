"use client";

import React from "react";

const DEMO_URL = "https://app.avorlio.com/w/golden-hvac-test";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32">
      {/* Background Editorial Visual Layer (HERO — Version B) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <picture>
          <source
            media="(max-width: 768px)"
            srcSet="/marketing/hero/avorlio-hero-mobile.webp"
          />
          <img
            src="/marketing/hero/avorlio-hero.webp"
            alt="Residential HVAC technician beside a home"
            fetchPriority="high"
            className="h-full w-full object-cover object-[75%_center] lg:object-right-top opacity-30 sm:opacity-45 lg:opacity-55 transition-opacity"
          />
        </picture>
        {/* Left directional scrim: Preserves dark negative space (#080A0E) for headline and CTA readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080A0E] via-[#080A0E]/95 to-transparent sm:via-[#080A0E]/85 lg:via-[#080A0E]/70" />
        {/* Vertical fades: Smooth blend with page top and trust strip */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#080A0E] via-transparent to-[#080A0E]" />
      </div>

      {/* Background ambient radial illumination */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-emerald-500/[0.07] via-emerald-500/[0.02] to-transparent blur-3xl pointer-events-none z-0" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Positioning, Headline & CTAs */}
          <div className="lg:col-span-7 max-w-2xl">
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>AI Front Office · Built for US Residential HVAC</span>
            </div>

            {/* Main Headline */}
            <h1 className="mt-6 text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-semibold tracking-[-0.035em] text-[#F7F5F0] leading-[1.04]">
              Your website can do more than collect requests.
            </h1>

            {/* Subheadline */}
            <p className="mt-6 text-lg sm:text-xl leading-relaxed text-[#9DA3AE]">
              Avorlio is the AI front office built for residential HVAC companies —
              answering homeowner questions, collecting service details, qualifying
              requests, and helping homeowners book available appointments.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <a
                href={DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F7F5F0] px-6 py-4 text-base font-semibold text-[#080A0E] shadow-sm transition hover:bg-white hover:shadow-lg hover:shadow-emerald-500/10 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span>See the HVAC experience</span>
                <span className="text-emerald-700 font-bold">→</span>
              </a>

              <a
                href="#get-started"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-6 py-4 text-base font-medium text-[#F7F5F0] transition hover:bg-white/[0.08] hover:border-white/25 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Get Avorlio for my HVAC company
              </a>
            </div>

            {/* Microcopy / Objection handler */}
            <div className="mt-6 flex items-center gap-2 text-xs sm:text-sm text-[#646E7E]">
              <svg
                className="h-4 w-4 shrink-0 text-emerald-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>Works with your existing website. No website rebuild required.</span>
            </div>
          </div>

          {/* Right Column: High-Fidelity Front Office & HVAC Equipment Console */}
          <div className="lg:col-span-5">
            {/* Mobile context visual: Sensible crop highlighting technician, home, and condenser */}
            <div className="relative mb-6 overflow-hidden rounded-2xl border border-white/15 shadow-xl lg:hidden">
              <img
                src="/marketing/hero/avorlio-hero-mobile.webp"
                alt="Residential HVAC technician beside a home"
                className="w-full h-auto object-cover max-h-[300px]"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C1016] via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono">
                <span className="rounded bg-[#0C1016]/90 px-2.5 py-0.5 text-emerald-400 border border-emerald-500/20 backdrop-blur-sm">
                  Field Service On-Site
                </span>
                <span className="text-[#9DA3AE] bg-[#0C1016]/80 px-2 py-0.5 rounded backdrop-blur-sm">
                  US Residential
                </span>
              </div>
            </div>

            <div className="relative rounded-3xl border border-white/15 bg-[#0C1016]/90 backdrop-blur-xl shadow-2xl overflow-hidden">
              {/* Architectural Top Bar: HVAC System Specs & Live Status */}
              <div className="border-b border-white/10 bg-[#0E141D] px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#F7F5F0]">
                    Avorlio Front Office · Active
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] uppercase text-[#9DA3AE] border border-white/[0.06]">
                    Google Cal Synced
                  </span>
                </div>
              </div>

              {/* Console Body: Dialogue Thread */}
              <div className="p-5 sm:p-6 space-y-4">
                {/* Dialogue context badge */}
                <div className="flex items-center justify-between text-[11px] text-[#646E7E] border-b border-white/[0.04] pb-2">
                  <span className="font-mono">Inbound Homeowner Session</span>
                  <span className="font-mono uppercase text-emerald-400 text-[10px]">
                    Illustrative homeowner experience
                  </span>
                </div>

                {/* Message 1: Homeowner */}
                <div className="flex flex-col items-end">
                  <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-white/10 px-4 py-2.5 text-xs sm:text-sm text-[#F7F5F0]">
                    My AC isn&apos;t cooling.
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-[#646E7E]">Homeowner · 7:42 PM</span>
                </div>

                {/* Message 2: Avorlio Front Office */}
                <div className="flex flex-col items-start">
                  <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-emerald-500/25 bg-emerald-950/30 px-4 py-2.5 text-xs sm:text-sm text-[#F7F5F0]">
                    Got it. I can collect a few details to help get your service request started. What&apos;s the best way to describe what&apos;s happening?
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-emerald-400">Avorlio Front Office · 7:42 PM</span>
                </div>

                {/* Message 3: Homeowner */}
                <div className="flex flex-col items-end">
                  <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-white/10 px-4 py-2.5 text-xs sm:text-sm text-[#F7F5F0]">
                    It&apos;s running, but the air is warm.
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-[#646E7E]">Homeowner · 7:43 PM</span>
                </div>

                {/* Qualification & Progression Status Card */}
                <div className="rounded-2xl border border-emerald-500/30 bg-[#0E151A] p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-medium text-emerald-300">
                    <span className="flex items-center gap-1.5">
                      <span className="text-emerald-400 font-bold">✓</span>
                      <span>Service details</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="text-emerald-400 font-bold">✓</span>
                      <span>Request qualified</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="text-emerald-400 font-bold">✓</span>
                      <span>Appointment available</span>
                    </span>
                  </div>

                  {/* Confirmed Appointment Window */}
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#141A23] p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-semibold text-[#F7F5F0]">
                          Tomorrow · 10:30 AM
                        </p>
                        <p className="text-[11px] text-[#9DA3AE]">
                          Available Appointment Window · Service Visit
                        </p>
                      </div>
                    </div>
                    <span className="hidden sm:inline-block rounded-md bg-emerald-400/10 px-2 py-1 text-[10px] font-semibold text-emerald-300 border border-emerald-400/20">
                      Confirmed
                    </span>
                  </div>
                </div>

                {/* Bottom Telemetry */}
                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/[0.06] text-center font-mono text-[10px]">
                  <div className="rounded-lg bg-white/[0.02] py-1.5 px-2 text-[#9DA3AE]">
                    EQUIPMENT: <span className="text-[#F7F5F0] font-semibold">Residential HVAC</span>
                  </div>
                  <div className="rounded-lg bg-white/[0.02] py-1.5 px-2 text-[#9DA3AE]">
                    ZONE: <span className="text-[#F7F5F0] font-semibold">Upstairs Split</span>
                  </div>
                  <div className="rounded-lg bg-white/[0.02] py-1.5 px-2 text-[#9DA3AE]">
                    CALENDAR: <span className="text-emerald-400 font-semibold">Synced</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
