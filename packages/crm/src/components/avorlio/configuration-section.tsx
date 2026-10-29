import React from "react";

export function ConfigurationSection() {
  const providerProvides = [
    { label: "Services", note: "Which cooling, heating, and IAQ jobs you handle" },
    { label: "Service area", note: "ZIP codes, counties, and service boundaries" },
    { label: "FAQs", note: "Pricing ranges, service fees, and warranties" },
    { label: "Business information", note: "Hours, emergency policies, license credentials" },
    { label: "Intake questions", note: "What information your team needs upfront" },
    { label: "Booking rules", note: "Buffer times, arrival windows, slots per day" },
    { label: "Calendar connection", note: "Google Calendar authorization for appointment sync" },
    { label: "Escalation & contact preferences", note: "Where urgent or complex inquiries get routed" },
  ];

  const avorlioConfigures = [
    { label: "AI front-office experience", note: "Tailored conversational tone aligned with your brand" },
    { label: "Approved answers", note: "Strict guardrails so only verified facts are stated" },
    { label: "Lead intake", note: "Structured collection of homeowner details and symptoms" },
    { label: "Qualification flow", note: "Automated verification against your territory and scope" },
    { label: "Booking flow", note: "Frictionless interactive calendar slot selection" },
    { label: "Calendar connection", note: "Google Calendar connection for appointment availability and bookings" },
    { label: "Email confirmations", note: "Branded confirmation emails sent to homeowners" },
    { label: "Website installation", note: "Configured directly on your existing website" },
    { label: "Company-specific testing", note: "End-to-end verification before going live" },
  ];

  return (
    <section className="border-t border-white/[0.08] bg-[#0A0D12] py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
            Done-For-You Delivery
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
            Your services. Your rules. Your front office.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
            You don&apos;t have to build chatbots, learn complex software, or manage prompt engineering. We configure Avorlio as a complete done-for-you service tailored directly to your residential HVAC company.
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          {/* LEFT COLUMN: What You Provide */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#0E1218] p-8 sm:p-10">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
              <div>
                <span className="font-mono text-xs uppercase text-[#9DA3AE]">
                  Input From Your Business
                </span>
                <h3 className="text-xl font-bold text-[#F7F5F0] mt-1">
                  What you provide
                </h3>
              </div>
              <span className="rounded-full bg-white/5 px-3 py-1 font-mono text-xs text-[#9DA3AE]">
                Simple onboarding review
              </span>
            </div>

            <ul className="mt-6 space-y-4">
              {providerProvides.map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold text-white">
                    →
                  </span>
                  <div>
                    <span className="text-sm font-semibold text-[#F7F5F0]">
                      {item.label}
                    </span>
                    <p className="text-xs text-[#9DA3AE] mt-0.5">{item.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* RIGHT COLUMN: What Avorlio Configures */}
          <div className="rounded-3xl border border-emerald-500/25 bg-[#0D1518] p-8 sm:p-10 shadow-xl shadow-emerald-950/20">
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-5">
              <div>
                <span className="font-mono text-xs uppercase text-emerald-400">
                  Done-For-You Setup
                </span>
                <h3 className="text-xl font-bold text-[#F7F5F0] mt-1">
                  What Avorlio configures
                </h3>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-300 border border-emerald-500/25">
                Handled completely for you
              </span>
            </div>

            <ul className="mt-6 space-y-4">
              {avorlioConfigures.map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold">
                    ✓
                  </span>
                  <div>
                    <span className="text-sm font-semibold text-[#F7F5F0]">
                      {item.label}
                    </span>
                    <p className="text-xs text-[#9DA3AE] mt-0.5">{item.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
