import React from "react";
import Image from "next/image";

export function HomeownerJourney() {
  const steps = [
    {
      num: "01",
      title: "Homeowner arrives",
      desc: "They land on your existing website with an urgent or routine heating/cooling need.",
      phase: "Arrival",
    },
    {
      num: "02",
      title: "Immediate answers",
      desc: "Approved answers about your services, service fees, and service areas in seconds.",
      phase: "Answers",
    },
    {
      num: "03",
      title: "Service explanation",
      desc: "Describes symptoms in plain English — whether the AC is blowing warm or the furnace is clicking.",
      phase: "Symptoms",
    },
    {
      num: "04",
      title: "Service details",
      desc: "Equipment age, system location, filter status, and property address collected clearly.",
      phase: "Intake",
    },
    {
      num: "05",
      title: "Qualification",
      desc: "Verified against your configured service boundaries, equipment types, and booking rules.",
      phase: "Rules",
    },
    {
      num: "06",
      title: "Available slots",
      desc: "When the configured flow allows it, live open slots from your Google Calendar are shown.",
      phase: "Availability",
    },
    {
      num: "07",
      title: "Appointment booked",
      desc: "The homeowner confirms their contact details and claims the appointment window.",
      phase: "Booking",
    },
    {
      num: "08",
      title: "Confirmation sent",
      desc: "Automated branded email confirmation is sent and event is synced to your calendar.",
      phase: "Sync",
    },
  ];

  return (
    <section className="py-24 md:py-32 border-t border-white/[0.06]">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
            Homeowner Experience Architecture
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
            From website visitor to appointment.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
            Instead of forcing every homeowner into a static contact form or voicemail, Avorlio provides a guided, responsive front-office path.
          </p>
        </div>

        {/* Environmental Visual Context: The American Home */}
        <div className="relative mt-12 mb-12 overflow-hidden rounded-3xl border border-white/10 shadow-2xl">
          <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full">
            <Image
              src="/marketing/hvac/american-home.webp"
              alt="Residential outdoor HVAC equipment beside an American home"
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-center"
            />
            {/* Atmospheric gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#080A0E] via-transparent to-transparent opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#080A0E]/70 via-transparent to-transparent" />

            <div className="absolute bottom-5 left-6 sm:bottom-6 sm:left-8 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#080A0E]/85 backdrop-blur-md px-3 py-1 font-mono text-[11px] font-semibold text-emerald-400 border border-emerald-500/25">
                Physical Setting · Residential HVAC
              </span>
              <span className="text-xs text-[#F7F5F0]/90 font-medium hidden sm:inline-block">
                Where home comfort begins and service visits are requested
              </span>
            </div>
          </div>
        </div>

        {/* 8-step pipeline visual */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 relative">
          {steps.map((s, idx) => (
            <div
              key={s.num}
              className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1218] p-6 transition-all duration-200 hover:border-emerald-500/35 hover:bg-[#121820]"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    STEP {s.num}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-[#646E7E] tracking-wider">
                    {s.phase}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-[#F7F5F0]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-[#9DA3AE] leading-relaxed">
                  {s.desc}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between pt-3 border-t border-white/[0.04]">
                <span className="text-[11px] text-[#646E7E]">
                  Progression {idx + 1} of 8
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-500/20 group-hover:bg-emerald-400 transition-colors" />
              </div>
            </div>
          ))}
        </div>

        {/* Factual disclaimer */}
        <div className="mt-8 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
          <p className="text-xs text-[#646E7E]">
            * Note: Visitors may ask general questions without booking; appointment presentation is governed entirely by your business rules and qualification criteria.
          </p>
        </div>
      </div>
    </section>
  );
}
