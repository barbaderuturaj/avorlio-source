import React from "react";
import Image from "next/image";

export function CredibilitySection() {
  const proofPillars = [
    {
      title: "Works with your existing website",
      description:
        "No complex website rebuild, no DNS migrations, and no hosting disruptions. Avorlio is configured directly on your existing website.",
      tag: "Zero Disruption",
    },
    {
      title: "Configured around your actual services",
      description:
        "Trained precisely on your cooling, heating, heat pump, and maintenance offerings. It only discusses the work your licensed technicians perform.",
      tag: "HVAC-Specific",
    },
    {
      title: "Uses approved business information",
      description:
        "Every response follows the guardrails, pricing ranges, service areas, and emergency triage rules you review and approve during onboarding.",
      tag: "Strict Guardrails",
    },
    {
      title: "Supports Google Calendar booking",
      description:
        "Appointments flow directly to your existing Google Calendar in real time, respecting your configured buffers and office hours.",
      tag: "Google Calendar Sync",
    },
    {
      title: "Done-for-you setup",
      description:
        "We configure the conversation flows, business rules, calendar integration, email notifications, and website install for you. No software for your team to learn.",
      tag: "Full Service",
    },
    {
      title: "Built specifically for residential HVAC",
      description:
        "Not a generic bot tailored for ecommerce or dentists. Built from the ground up for homeowners who need fast cooling, heating, or seasonal maintenance.",
      tag: "Trade Focused",
    },
  ];

  return (
    <section className="border-t border-white/[0.08] bg-[#0A0D12] py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
            Operational Principles
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
            Built for the way residential HVAC companies work.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
            Factual engineering standards designed to protect your daily operations, honor your business schedule, and give homeowners a reliable experience.
          </p>
        </div>

        {/* 6 Proof Cards */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {proofPillars.map((p) => (
            <div
              key={p.title}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1218] p-7 transition hover:border-white/[0.14]"
            >
              <div>
                <span className="inline-block rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                  {p.tag}
                </span>

                <h3 className="mt-4 text-lg font-semibold text-[#F7F5F0]">
                  {p.title}
                </h3>

                <p className="mt-2.5 text-sm text-[#9DA3AE] leading-relaxed">
                  {p.description}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-1.5 border-t border-white/[0.06] pt-4 text-xs font-medium text-emerald-400">
                <span>✓ Verified operational standard</span>
              </div>
            </div>
          ))}
        </div>

        {/* Service Relationship & Credibility Visual */}
        <div className="mt-14 overflow-hidden rounded-3xl border border-white/10 bg-[#0E1218] shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 min-w-0 p-7 sm:p-9 order-2 lg:order-1">
            <span className="font-mono text-xs uppercase tracking-wider text-emerald-400 font-semibold">
              Homeowner Relationship
            </span>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#F7F5F0]">
              The trust that turns visitors into lifelong customers.
            </h3>
            <p className="mt-3 text-sm text-[#9DA3AE] leading-relaxed">
              Heating and cooling decisions are personal. Homeowners want quick answers, respectful service intake, and clear arrival times. Avorlio delivers a responsive experience from the first website click to the front door handshake.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-white/[0.06] pt-4 text-xs">
              <div className="flex items-center gap-2 text-[#F7F5F0]">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Clear symptom intake</span>
              </div>
              <div className="flex items-center gap-2 text-[#F7F5F0]">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>No voicemail bottlenecks</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 w-full relative aspect-[16/10] lg:aspect-auto lg:h-full lg:self-stretch min-h-[280px] order-1 lg:order-2">
            <Image
              src="/marketing/hvac/homeowner-moment.webp"
              alt="Homeowner speaking with an HVAC technician"
              fill
              sizes="(max-width: 1024px) 100vw, 500px"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1218] via-transparent to-transparent lg:hidden" />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Reusable Testimonial component container ready for verified real-customer quotes.
 * Intentionally left unpopulated until verified founding customer quotes are approved.
 */
export function RealCustomerTestimonialSlot({
  quote,
  author,
  company,
  location,
}: {
  quote?: string;
  author?: string;
  company?: string;
  location?: string;
}) {
  if (!quote || !author) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0E1218] p-6 text-[#F7F5F0]">
      <p className="italic text-base">&ldquo;{quote}&rdquo;</p>
      <div className="mt-4 border-t border-white/10 pt-3">
        <p className="font-semibold text-sm">{author}</p>
        <p className="text-xs text-[#9DA3AE]">{company} · {location}</p>
      </div>
    </div>
  );
}
