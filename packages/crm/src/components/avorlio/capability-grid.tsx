import React from "react";

export function CapabilityGrid() {
  const capabilities = [
    {
      title: "24/7 website AI front office",
      desc: "Greets every after-hours and daytime website visitor with a conversational path rather than a dead-end submission box.",
    },
    {
      title: "Approved HVAC FAQ answering",
      desc: "Responds using strictly approved information covering service rates, emergency policies, warranties, and business hours.",
    },
    {
      title: "Lead capture",
      desc: "Records verified homeowner contact info, property address, and preferred callback channels automatically.",
    },
    {
      title: "Service-request intake",
      desc: "Collects symptom details (cooling failure, heating cycle errors, water leaks) so your team has context before calling back or arriving.",
    },
    {
      title: "Lead qualification",
      desc: "Filters requests against your service territory, supported equipment brands, and residential vs commercial scope.",
    },
    {
      title: "Appointment availability",
      desc: "Reads open calendar windows and presents real-time availability matching your business booking rules.",
    },
    {
      title: "Appointment booking",
      desc: "Permits qualified homeowners to claim an available arrival window directly from the website conversation.",
    },
    {
      title: "Google Calendar sync",
      desc: "Immediately places confirmed jobs onto your connected Google Calendar to eliminate double-booking.",
    },
    {
      title: "Email confirmations",
      desc: "Sends branded confirmation emails to homeowners with appointment recap and technician arrival details.",
    },
    {
      title: "Operator workspace",
      desc: "Provides a central operational view of lead transcripts, bookings, and qualification logs for your office team.",
    },
  ];

  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
            System Scope
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
            The repetitive front-office work, handled.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
            Avorlio is designed for operational predictability. It performs structured front-office duties according to explicit rules configured for your HVAC company.
          </p>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
          {capabilities.map((cap, idx) => (
            <div
              key={cap.title}
              className="flex items-start gap-4 rounded-2xl border border-white/[0.08] bg-[#0E1218] p-6 transition hover:border-white/[0.14]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-bold">
                {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#F7F5F0]">
                  {cap.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#9DA3AE] leading-relaxed">
                  {cap.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
