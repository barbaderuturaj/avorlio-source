"use client";

import React, { useState } from "react";

export function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      question: "Is Avorlio just a chatbot?",
      answer:
        "No. Chat is the customer-facing entry point, but the goal is a broader website front-office flow: approved answers, service intake, qualification, appointment availability, booking, Google Calendar connection, and email confirmation.",
    },
    {
      question: "Do we need a new website?",
      answer: "No. Avorlio is designed to work with your existing website.",
    },
    {
      question: "Does Avorlio connect to Google Calendar?",
      answer:
        "Yes. The current V1 supports Google Calendar connection for booking availability and appointments.",
    },
    {
      question: "Can Avorlio answer questions about our business?",
      answer:
        "Yes. It is configured around approved business information, services, FAQs, and rules supplied or approved during onboarding.",
    },
    {
      question: "Does Avorlio replace our office staff?",
      answer:
        "No. Avorlio gives website visitors another 24/7 path to get answers, provide service details, and book when the configured flow allows it. Your team can continue its normal workflow.",
    },
    {
      question: "Does the founding offer include SMS or phone AI?",
      answer:
        "Not in the current founding-customer offer. The current offer focuses on the website front office, booking, calendar connection, email confirmation, and operator workflow.",
    },
    {
      question: "What does setup involve?",
      answer:
        "Avorlio is configured around your services, service area, FAQs, business information, intake questions, booking rules, calendar settings, and website journey. The setup is done for you.",
    },
    {
      question: "What happens if we need something outside the current V1?",
      answer:
        "We'll confirm the requirement before making any commitment. Requests outside the current founding offer are not automatically included.",
    },
  ];

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="border-t border-white/[0.08] bg-[#0A0D12] py-24 md:py-32 scroll-mt-20">
      <div className="mx-auto max-w-4xl px-6 sm:px-8">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
            Frequently Asked Questions
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F5F0]">
            Clear answers before getting started.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#9DA3AE]">
            Everything you need to know about the Avorlio AI front office and onboarding process.
          </p>
        </div>

        <div className="mt-16 space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? "border-emerald-500/30 bg-[#0E151A]"
                    : "border-white/[0.08] bg-[#0E1218] hover:border-white/[0.14]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="flex w-full items-center justify-between p-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${idx}`}
                  id={`faq-question-${idx}`}
                >
                  <span className="text-base sm:text-lg font-medium text-[#F7F5F0]">
                    {faq.question}
                  </span>
                  <span
                    className={`ml-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 text-xs font-bold transition-transform duration-200 ${
                      isOpen
                        ? "rotate-180 bg-emerald-400 text-black border-transparent"
                        : "text-[#9DA3AE]"
                    }`}
                    aria-hidden="true"
                  >
                    ↓
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={`faq-answer-${idx}`}
                    role="region"
                    aria-labelledby={`faq-question-${idx}`}
                    className="px-6 pb-6 pt-1 text-sm sm:text-base leading-relaxed text-[#9DA3AE] border-t border-white/[0.04]"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
