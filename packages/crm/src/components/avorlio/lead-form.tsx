"use client";

import React, { useState, useTransition } from "react";
import { submitInboundLeadAction } from "@/app/(public)/actions";

export function LeadForm() {
  const [pending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState<
    "See the HVAC experience" | "Get Avorlio for my company" | "Ask a question"
  >("Get Avorlio for my company");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    startTransition(async () => {
      try {
        const result = await submitInboundLeadAction({
          name,
          company,
          website,
          email,
          interest,
        });

        if (result.success) {
          setSuccess(true);
        } else {
          setErrorMessage(result.error || "Submission failed. Please try again.");
        }
      } catch (err) {
        console.error("Lead form error:", err);
        setErrorMessage("An unexpected error occurred. You can reach us directly at hello@avorlio.com.");
      }
    });
  };

  return (
    <section id="get-started" className="py-24 md:py-32 scroll-mt-20">
      <div className="mx-auto max-w-4xl px-6 sm:px-8">
        <div className="rounded-3xl border border-white/10 bg-[#0E1218] p-8 sm:p-12 lg:p-16 shadow-2xl relative">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
              Inbound Review
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
              Let&apos;s look at your website.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#9DA3AE] leading-relaxed">
              Tell us a little about your HVAC company and we&apos;ll show you how we&apos;d configure the front office.
            </p>
          </div>

          {success ? (
            <div className="mt-10 rounded-2xl border border-emerald-500/30 bg-[#0D1815] p-8 text-center animate-fade-in">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="mt-5 text-xl font-semibold text-[#F7F5F0]">
                Thanks — we&apos;ve got it.
              </h3>
              <p className="mt-2 text-sm text-[#9DA3AE] max-w-md mx-auto">
                We&apos;ll review the details and follow up personally.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setSuccess(false);
                    setName("");
                    setCompany("");
                    setWebsite("");
                    setEmail("");
                  }}
                  className="text-xs font-mono text-emerald-400 hover:underline"
                >
                  Submit another website review →
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-10 space-y-6">
              {errorMessage && (
                <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4 text-sm text-red-200">
                  <p>{errorMessage}</p>
                </div>
              )}

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Name */}
                <div>
                  <label htmlFor="lead-name" className="block text-xs font-medium text-[#F7F5F0] mb-2">
                    Name <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. David Miller"
                    className="w-full rounded-xl border border-white/10 bg-[#141A23] px-4 py-3 text-sm text-[#F7F5F0] placeholder-[#646E7E] transition focus:border-emerald-400 focus:bg-[#18202B] focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                {/* Company */}
                <div>
                  <label htmlFor="lead-company" className="block text-xs font-medium text-[#F7F5F0] mb-2">
                    Company <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    id="lead-company"
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Miller Heating & Air"
                    className="w-full rounded-xl border border-white/10 bg-[#141A23] px-4 py-3 text-sm text-[#F7F5F0] placeholder-[#646E7E] transition focus:border-emerald-400 focus:bg-[#18202B] focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                {/* Website */}
                <div>
                  <label htmlFor="lead-website" className="block text-xs font-medium text-[#F7F5F0] mb-2">
                    Website <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    id="lead-website"
                    type="text"
                    required
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="e.g. millerhvac.com"
                    className="w-full rounded-xl border border-white/10 bg-[#141A23] px-4 py-3 text-sm text-[#F7F5F0] placeholder-[#646E7E] transition focus:border-emerald-400 focus:bg-[#18202B] focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="lead-email" className="block text-xs font-medium text-[#F7F5F0] mb-2">
                    Email <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    id="lead-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. david@millerhvac.com"
                    className="w-full rounded-xl border border-white/10 bg-[#141A23] px-4 py-3 text-sm text-[#F7F5F0] placeholder-[#646E7E] transition focus:border-emerald-400 focus:bg-[#18202B] focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
              </div>

              {/* Interest Selector */}
              <div>
                <label className="block text-xs font-medium text-[#F7F5F0] mb-2.5">
                  I&apos;d like to...
                </label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    "See the HVAC experience",
                    "Get Avorlio for my company",
                    "Ask a question",
                  ].map((option) => {
                    const isSelected = interest === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          setInterest(
                            option as
                              | "See the HVAC experience"
                              | "Get Avorlio for my company"
                              | "Ask a question"
                          )
                        }
                        className={`flex items-center justify-center rounded-xl border p-3 text-xs font-medium transition focus:outline-none focus:ring-1 focus:ring-emerald-400 ${
                          isSelected
                            ? "border-emerald-400 bg-emerald-500/10 text-emerald-300 font-semibold"
                            : "border-white/10 bg-[#141A23] text-[#9DA3AE] hover:border-white/20 hover:text-[#F7F5F0]"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F7F5F0] py-4 text-base font-semibold text-[#080A0E] shadow-sm transition hover:bg-white hover:shadow-lg hover:shadow-emerald-500/10 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {pending ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Reviewing website details...
                    </span>
                  ) : (
                    <>
                      <span>Show me the Avorlio setup</span>
                      <span className="text-emerald-700 font-bold">→</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#646E7E] pt-2">
                <span>Direct review by the Avorlio team. No spam, ever.</span>
                <a
                  href="mailto:hello@avorlio.com?subject=Avorlio%20for%20my%20HVAC%20company"
                  className="text-[#9DA3AE] hover:text-white underline underline-offset-4"
                >
                  Or email hello@avorlio.com directly
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
