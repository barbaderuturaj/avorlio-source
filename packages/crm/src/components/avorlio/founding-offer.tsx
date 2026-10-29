import React from "react";

export function FoundingOffer() {
  const inclusions = [
    "Full done-for-you configuration around your business",
    "Tailored residential HVAC intake & qualification rules",
    "Google Calendar booking connection",
    "Automated branded confirmation emails",
    "Configured directly on your existing website",
    "Dedicated operational review & pre-launch testing",
    "Ongoing support and configuration adjustments",
  ];

  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-4xl rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-[#10171D] via-[#0E1319] to-[#0A0D12] p-8 sm:p-12 lg:p-16 shadow-2xl relative overflow-hidden">
          {/* Subtle accent blur */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

          {/* Header pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Available to the first 3 HVAC founding customers</span>
          </div>

          <h2 className="mt-6 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
            Start with the Avorlio founding offer.
          </h2>

          <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed max-w-2xl">
            A single, all-inclusive monthly partnership. We handle the complete setup, business rules, calendar connection, and website integration directly with you.
          </p>

          {/* Pricing Box */}
          <div className="mt-10 grid gap-8 rounded-2xl border border-white/10 bg-[#080A0E]/80 p-6 sm:p-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-[#F7F5F0]">
                  $299
                </span>
                <span className="font-mono text-sm text-[#9DA3AE]">
                  USD / month
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-emerald-400">
                $0 setup fee · Done-for-you configuration
              </p>
              <p className="mt-1 text-xs text-[#646E7E]">
                No software complexity for your office staff.
              </p>
            </div>

            <div className="md:col-span-7 border-t border-white/10 md:border-t-0 md:border-l md:pl-8 pt-6 md:pt-0">
              <a
                href="#get-started"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F7F5F0] px-6 py-4 text-base font-semibold text-[#080A0E] shadow-sm transition hover:bg-white hover:shadow-lg hover:shadow-emerald-500/10 active:scale-[0.99]"
              >
                <span>Get Avorlio for my HVAC company</span>
                <span className="text-emerald-700 font-bold">→</span>
              </a>
              <p className="mt-3 text-center text-xs text-[#9DA3AE]">
                We&apos;ll review your website and show you the setup we&apos;d recommend.
              </p>
            </div>
          </div>

          {/* Inclusions checklist */}
          <div className="mt-10 border-t border-white/[0.08] pt-8">
            <p className="font-mono text-xs uppercase tracking-wider text-[#9DA3AE] mb-4">
              What&apos;s included in the founding offer:
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {inclusions.map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-sm text-[#F7F5F0]/90">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
