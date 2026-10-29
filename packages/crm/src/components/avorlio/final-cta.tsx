import React from "react";

const DEMO_URL = "https://app.avorlio.com/w/golden-hvac-test";

export function FinalCTA() {
  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#121820] via-[#0E131A] to-[#080A0E] px-8 py-14 sm:px-16 sm:py-20 text-center shadow-2xl">
          {/* Subtle green ambient spotlight */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-emerald-500/[0.08] blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="inline-block rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-xs uppercase tracking-wider text-emerald-300">
              AI Front Office · HVAC
            </span>

            <h2 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
              Give your website a front office.
            </h2>

            <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
              Avorlio gives residential HVAC companies another way to answer homeowners, collect service details, and move qualified requests toward available appointments.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href={DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#F7F5F0] px-6 py-4 text-base font-semibold text-[#080A0E] shadow-sm transition hover:bg-white hover:shadow-lg hover:shadow-emerald-500/10 active:scale-[0.99]"
              >
                <span>See the HVAC experience</span>
                <span className="text-emerald-700 font-bold">→</span>
              </a>

              <a
                href="#get-started"
                className="inline-flex w-full sm:w-auto items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-6 py-4 text-base font-medium text-[#F7F5F0] transition hover:bg-white/[0.08] hover:border-white/25 active:scale-[0.99]"
              >
                Get Avorlio →
              </a>
            </div>

            <p className="mt-6 text-xs text-[#646E7E]">
              Works with your existing website · Done-for-you configuration · Google Calendar sync
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
