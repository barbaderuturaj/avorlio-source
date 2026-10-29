import React from "react";
import Image from "next/image";

export function FrontOfficeExperience() {
  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Context & Narrative */}
          <div className="lg:col-span-5 max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
              The Homeowner Interaction
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
              Meet the front office your website never had.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
              When a homeowner lands on your website after hours or during a busy afternoon, they don&apos;t want a dead-end submission box. They get a calm, guided conversation that handles HVAC service requests and moves toward an available appointment.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                  1
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#F7F5F0]">Instant Service Area Verification</h4>
                  <p className="text-xs text-[#9DA3AE] mt-0.5">
                    Checks addresses against your configured ZIP code boundaries instantly.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                  2
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#F7F5F0]">Symptom-Level Detail Collection</h4>
                  <p className="text-xs text-[#9DA3AE] mt-0.5">
                    Collects symptoms like warm air, strange noises, or no power so your team has context before calling back or arriving.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                  3
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#F7F5F0]">Direct Slot Booking to Google Calendar</h4>
                  <p className="text-xs text-[#9DA3AE] mt-0.5">
                    Only qualified jobs view open appointment windows, preventing schedule chaos.
                  </p>
                </div>
              </div>
            </div>

            {/* Operational Context Card */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0C1016] shadow-xl">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src="/marketing/hvac/technician-detail.webp"
                  alt="Residential HVAC technician preparing for a service visit"
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C1016] via-transparent to-transparent opacity-90" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono">
                  <span className="rounded bg-[#080A0E]/80 backdrop-blur-sm px-2.5 py-0.5 text-emerald-400 border border-emerald-500/20">
                    Diagnostic Readiness
                  </span>
                  <span className="text-[#9DA3AE] bg-[#080A0E]/80 backdrop-blur-sm px-2 py-0.5 rounded">
                    Field Context Before Arrival
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Interactive Conversation Mockup */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/15 bg-[#0C1016] p-6 sm:p-8 shadow-2xl">
              {/* Window Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  </div>
                  <span className="font-mono text-xs text-[#F7F5F0] font-medium ml-2">
                    Avorlio Front Office · Interactive Session
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-emerald-400 border border-emerald-500/20">
                  Illustrative homeowner experience
                </span>
              </div>

              {/* Chat Thread */}
              <div className="mt-6 space-y-4">
                {/* 1. Homeowner Message */}
                <div className="flex flex-col items-end">
                  <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-white/10 px-4 py-3 text-sm text-[#F7F5F0]">
                    My upstairs AC isn&apos;t cooling. Do you service my area?
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-[#646E7E]">Homeowner · 7:42 PM</span>
                </div>

                {/* 2. Avorlio Message */}
                <div className="flex flex-col items-start">
                  <div className="max-w-[88%] sm:max-w-[80%] rounded-2xl rounded-tl-sm border border-emerald-500/25 bg-emerald-950/25 px-4 py-3 text-sm text-[#F7F5F0] shadow-sm">
                    Yes. I can help you get started. Is the system running but blowing warm air, or is it not turning on?
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-emerald-400">Avorlio Front Office · 7:42 PM</span>
                </div>

                {/* 3. Homeowner Message */}
                <div className="flex flex-col items-end">
                  <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-white/10 px-4 py-3 text-sm text-[#F7F5F0]">
                    It&apos;s running, but the air is warm.
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-[#646E7E]">Homeowner · 7:43 PM</span>
                </div>

                {/* 4. Avorlio Message */}
                <div className="flex flex-col items-start">
                  <div className="max-w-[88%] sm:max-w-[80%] rounded-2xl rounded-tl-sm border border-emerald-500/25 bg-emerald-950/25 px-4 py-3 text-sm text-[#F7F5F0]">
                    Got it. I&apos;ll collect a few details so the service team has what they need.
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-emerald-400">Avorlio Front Office · 7:43 PM</span>
                </div>

                {/* Qualification & Progression Status Card */}
                <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-[#0E151A] p-4.5 sm:p-5">
                  <div className="grid grid-cols-3 gap-2 border-b border-white/10 pb-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-300">
                      <span>✓</span>
                      <span>Service request</span>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-300">
                      <span>✓</span>
                      <span>Qualified</span>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-300">
                      <span>✓</span>
                      <span>Appointment ready</span>
                    </div>
                  </div>

                  {/* Confirmed Appointment Card */}
                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-xl border border-white/10 bg-[#141A23] p-4">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#F7F5F0]">
                          Tomorrow · 10:30 AM
                        </p>
                        <p className="text-xs text-[#9DA3AE]">
                          Residential Service Visit · Upstairs Split AC
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 sm:mt-0 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-300 border border-emerald-400/25">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Google Cal Synced
                      </span>
                    </div>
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
