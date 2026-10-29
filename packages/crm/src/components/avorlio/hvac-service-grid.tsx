import React from "react";
import Image from "next/image";

export function HvacServiceGrid() {
  const services = [
    {
      title: "AC Repair",
      tag: "Cooling Triage",
      badgeStyle: "border-cyan-500/25 bg-cyan-500/10 text-cyan-300",
      desc: "Captures symptoms (warm air, freezing coils, strange noises, leaks), system age, and urgent comfort needs before your team calls back or arrives.",
      intakeHighlights: ["Airflow vs cooling loss", "Thermostat reading check", "Emergency status flags"],
    },
    {
      title: "AC Replacement",
      tag: "Equipment Estimation",
      badgeStyle: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
      desc: "Gathers square footage, home layout, current equipment age, and schedules an in-home estimate for complete system changeouts.",
      intakeHighlights: ["Existing SEER/system type", "Homeowner property details", "Estimate appointment booking"],
    },
    {
      title: "Heating & Furnace",
      tag: "Winter Service",
      badgeStyle: "border-amber-500/25 bg-amber-500/10 text-amber-300",
      desc: "Triages heating failures, ignition issues, or unusual burner sounds. Flags gas safety protocols and routes for technician evaluation.",
      intakeHighlights: ["Gas vs electric heating", "Pilot/blower failure symptoms", "Urgent cold-weather triage"],
    },
    {
      title: "Maintenance & Tune-Ups",
      tag: "Preventive Care",
      badgeStyle: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
      desc: "Streams routine 21-point inspections and seasonal system checkups into scheduled calendar windows without tying up office phones.",
      intakeHighlights: ["Seasonal tune-up slots", "Multi-unit properties", "Filter size and service history"],
    },
    {
      title: "Heat Pumps",
      tag: "Electrification",
      badgeStyle: "border-blue-500/25 bg-blue-500/10 text-blue-300",
      desc: "Handles intake for dual-fuel and inverter heat pump inquiries, defrost cycle questions, and cold-climate heating concerns.",
      intakeHighlights: ["Auxiliary heat behavior", "Outdoor unit inspection notes", "Inverter system qualification"],
    },
    {
      title: "Ductless Mini-Splits",
      tag: "Zoned Comfort",
      badgeStyle: "border-teal-500/25 bg-teal-500/10 text-teal-300",
      desc: "Collects zone counts, single vs multi-head configuration, and specific room symptoms for additions, basements, or sunrooms.",
      intakeHighlights: ["Number of indoor heads", "Error code collection", "Zoned comfort requirements"],
    },
  ];

  return (
    <section className="border-t border-white/[0.08] bg-[#0A0D12] py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
            HVAC Service Coverage
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
            Built around the jobs your team actually handles.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
            Configured around your specific services, service fees, and booking rules. Avorlio handles structured intake, answers approved business FAQs, and qualifies requests — leaving physical inspection and diagnosis to your certified technicians.
          </p>
        </div>

        {/* 6 HVAC Modules */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1218] p-7 transition-all duration-200 hover:border-emerald-500/30 hover:shadow-xl hover:shadow-emerald-950/20"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${item.badgeStyle}`}
                  >
                    {item.tag}
                  </span>
                </div>

                <h3 className="mt-4 text-xl font-semibold text-[#F7F5F0]">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm text-[#9DA3AE] leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="mt-6 border-t border-white/[0.06] pt-4">
                <p className="font-mono text-[10px] uppercase text-[#646E7E] mb-2">
                  Intake Information Provided to Your Team:
                </p>
                <ul className="space-y-1.5 text-xs text-[#F7F5F0]/85">
                  {item.intakeHighlights.map((highlight) => (
                    <li key={highlight} className="flex items-center gap-2">
                      <span className="text-emerald-400">·</span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Physical Equipment Context Banner */}
        <div className="mt-14 overflow-hidden rounded-3xl border border-white/10 bg-[#0E1218] shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 w-full relative aspect-[16/10] lg:aspect-auto lg:h-full lg:self-stretch min-h-[260px]">
            <Image
              src="/marketing/hvac/equipment.webp"
              alt="Residential outdoor HVAC equipment beside an American home"
              fill
              sizes="(max-width: 1024px) 100vw, 500px"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1218] via-transparent to-transparent lg:hidden" />
          </div>
          <div className="lg:col-span-7 min-w-0 p-7 sm:p-9">
            <span className="font-mono text-xs uppercase tracking-wider text-emerald-400 font-semibold">
              Equipment Intake Context
            </span>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#F7F5F0]">
              Trained for physical equipment details, not guesswork.
            </h3>
            <p className="mt-3 text-sm text-[#9DA3AE] leading-relaxed">
              Whether a homeowner is reporting cooling loss on an outdoor split condenser, defrost cycle behavior on an inverter heat pump, or ignition codes on a furnace, Avorlio gathers structured symptom details, system age, and equipment location so your team arrives prepared.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 font-mono text-xs text-[#9DA3AE]">
              <span className="rounded-lg bg-white/[0.04] px-3 py-1.5 border border-white/[0.06] text-[#F7F5F0]">
                Outdoor Condensers
              </span>
              <span className="rounded-lg bg-white/[0.04] px-3 py-1.5 border border-white/[0.06] text-[#F7F5F0]">
                Inverter Heat Pumps
              </span>
              <span className="rounded-lg bg-white/[0.04] px-3 py-1.5 border border-white/[0.06] text-[#F7F5F0]">
                Split & Packaged Units
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
