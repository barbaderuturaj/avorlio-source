import React from "react";

export function TrustStrip() {
  const points = [
    { label: "Your approved services", detail: "AC, heat pumps, furnaces & tune-ups" },
    { label: "Your service area", detail: "Exact ZIP codes & service territory" },
    { label: "Your booking rules", detail: "Buffer times, service rates & slots" },
    { label: "Google Calendar sync", detail: "Real-time appointment availability" },
  ];

  return (
    <section className="border-y border-white/[0.08] bg-[#0E1218]/50 py-10">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          {/* Core statement */}
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
              AI Front Office for Residential HVAC
            </p>
            <p className="mt-2 text-base sm:text-lg font-medium text-[#F7F5F0]">
              Built around your services, service area, FAQs, intake questions, booking rules, and business information.
            </p>
          </div>

          {/* Configuration pillars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:gap-6">
            {points.map((p) => (
              <div
                key={p.label}
                className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-white/[0.12]"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F7F5F0]">
                  <span className="text-emerald-400">✓</span>
                  <span>{p.label}</span>
                </div>
                <p className="mt-1 text-[11px] text-[#9DA3AE] leading-tight">
                  {p.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
