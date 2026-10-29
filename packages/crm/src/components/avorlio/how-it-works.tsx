import React from "react";
import Image from "next/image";

export function HowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Configure",
      desc: "We configure Avorlio around your services, service area, FAQs, business information, intake questions, and booking rules.",
      detail: "Done-for-you customization ensuring every response aligns strictly with your business policies.",
    },
    {
      num: "02",
      title: "Install",
      desc: "Avorlio is added to your existing website.",
      detail: "Configured and added to your existing website without touching your domain, hosting, or current design.",
    },
    {
      num: "03",
      title: "Go live",
      desc: "Your homeowners get another way to get answers, provide service details, and book when the configured flow allows it.",
      detail: "24/7 coverage so evening and weekend website visitors move into qualified appointments.",
    },
  ];

  return (
    <section id="how-it-works" className="py-24 md:py-32 scroll-mt-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
            Implementation Process
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
            How it works
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
            Three straightforward steps to give your website a managed front office.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {steps.map((item) => (
            <div
              key={item.num}
              className="relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1218] p-8 transition-all hover:border-emerald-500/25"
            >
              <div>
                <span className="font-mono text-2xl font-bold text-emerald-400">
                  {item.num}
                </span>

                <h3 className="mt-4 text-2xl font-semibold text-[#F7F5F0]">
                  {item.title}
                </h3>

                <p className="mt-4 text-base text-[#F7F5F0]/90 leading-relaxed font-medium">
                  &ldquo;{item.desc}&rdquo;
                </p>

                <p className="mt-3 text-sm text-[#9DA3AE] leading-relaxed">
                  {item.detail}
                </p>
              </div>

              <div className="mt-8 border-t border-white/[0.06] pt-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#646E7E]">
                  Phase {item.num} · Done-For-You
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Field Service Reality Visual */}
        <div className="mt-14 overflow-hidden rounded-3xl border border-white/10 bg-[#0E1218] shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 w-full relative aspect-[16/10] lg:aspect-auto lg:h-full lg:self-stretch min-h-[280px]">
            <Image
              src="/marketing/hvac/technician.webp"
              alt="Residential HVAC technician preparing for a service visit"
              fill
              sizes="(max-width: 1024px) 100vw, 500px"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1218] via-transparent to-transparent lg:hidden" />
          </div>
          <div className="lg:col-span-7 min-w-0 p-7 sm:p-9">
            <span className="font-mono text-xs uppercase tracking-wider text-emerald-400 font-semibold">
              Field Service Reality
            </span>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#F7F5F0]">
              Built to support your team in the field.
            </h3>
            <p className="mt-3 text-sm text-[#9DA3AE] leading-relaxed">
              When a homeowner books through Avorlio, your technician arrives knowing the symptoms, system location, and homeowner concern upfront. Less phone tag, fewer dead-end inquiries, and more productive field hours.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-4 text-xs font-medium text-emerald-400">
              <span>✓ Verified operational standard</span>
              <span className="text-[#646E7E]">·</span>
              <span className="text-[#9DA3AE]">Calm, qualified arrival windows</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
