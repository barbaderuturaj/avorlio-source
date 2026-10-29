import React from "react";

export function ExistingWebsiteFlow() {
  const steps = [
    { title: "YOUR EXISTING WEBSITE", subtitle: "WordPress, Webflow, Squarespace, or Custom" },
    { title: "AVORLIO FRONT OFFICE", subtitle: "Configured front-office path on your existing website" },
    { title: "HOMEOWNER INTERACTION", subtitle: "Answers approved FAQs and captures symptoms" },
    { title: "QUALIFIED SERVICE REQUEST", subtitle: "Filtered by ZIP code, system type, and emergency rules" },
    { title: "AVAILABLE APPOINTMENT", subtitle: "Available appointment windows based on your calendar" },
    { title: "GOOGLE CALENDAR SYNC", subtitle: "Instant event creation with email confirmations" },
  ];

  const pillars = [
    {
      title: "Existing Website",
      desc: "No redesign or hosting migration needed. Avorlio is installed and configured on your current site.",
    },
    {
      title: "Company-Specific Configuration",
      desc: "Configured strictly around your service rates, working hours, emergency procedures, and service territories.",
    },
    {
      title: "Google Calendar Connection",
      desc: "Direct connection with Google Calendar so appointments appear where your team already manages bookings.",
    },
    {
      title: "Booking Availability Controls",
      desc: "Configure travel buffers, maximum jobs per day, and slot windows to prevent double booking.",
    },
    {
      title: "Email Confirmation",
      desc: "Homeowners immediately receive complete booking details and service summaries in their inbox.",
    },
  ];

  return (
    <section className="border-t border-white/[0.08] bg-[#0A0D12] py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
            Frictionless Integration
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
            Keep the website you already paid for.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
            Avorlio is managed on your existing website. No website migration required. You keep your domain, your SEO, and your current branding.
          </p>
        </div>

        {/* Visual Pipeline Diagram */}
        <div className="mt-16 rounded-3xl border border-white/[0.08] bg-[#0E1218] p-6 sm:p-10 shadow-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-[#646E7E] mb-8 text-center sm:text-left">
            Operational Integration Pipeline
          </p>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 relative">
            {steps.map((step, idx) => (
              <div
                key={step.title}
                className="relative flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#141A23] p-4 text-center"
              >
                <div>
                  <span className="font-mono text-[10px] uppercase text-emerald-400 font-semibold">
                    0{idx + 1}
                  </span>
                  <h4 className="mt-2 text-xs font-bold uppercase tracking-wider text-[#F7F5F0]">
                    {step.title}
                  </h4>
                  <p className="mt-1.5 text-[11px] text-[#9DA3AE] leading-tight">
                    {step.subtitle}
                  </p>
                </div>

                {idx < steps.length - 1 && (
                  <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-[#646E7E]">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 5 Objection-Removal Pillars */}
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 pt-8 border-t border-white/[0.06]">
            {pillars.map((item) => (
              <div key={item.title} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <h4 className="text-sm font-semibold text-[#F7F5F0]">{item.title}</h4>
                </div>
                <p className="text-xs text-[#9DA3AE] leading-relaxed pl-5">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
