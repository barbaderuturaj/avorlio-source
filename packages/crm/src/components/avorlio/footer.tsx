import React from "react";
import Link from "next/link";
import { BrandLogo } from "./brand-mark";

const DEMO_URL = "https://app.avorlio.com/w/golden-hvac-test";
const LOGIN_URL = "https://app.avorlio.com/login";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#07090C] py-16 text-sm text-[#9DA3AE]">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand & Descriptor */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-block transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg"
            >
              <BrandLogo markSize={30} />
            </Link>
            <p className="mt-4 max-w-sm text-sm text-[#9DA3AE] leading-relaxed">
              AI Front Office for US Residential HVAC Companies. Answering homeowner questions, qualifying service requests, and syncing appointments to Google Calendar.
            </p>
            <p className="mt-4 font-mono text-xs text-[#646E7E]">
              Operating scope: US residential HVAC only.
            </p>
          </div>

          {/* Links Column 1: Product Navigation */}
          <div className="lg:col-span-4 sm:grid sm:grid-cols-2 gap-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#F7F5F0] font-semibold">
                Product
              </p>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a
                    href="#how-it-works"
                    className="transition hover:text-[#F7F5F0]"
                  >
                    How it works
                  </a>
                </li>
                <li>
                  <a
                    href={DEMO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-[#F7F5F0]"
                  >
                    <span>HVAC experience</span>
                    <span className="rounded-full bg-emerald-400/10 px-1.5 py-0.2 text-[9px] font-semibold text-emerald-400 border border-emerald-400/20">
                      Live
                    </span>
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition hover:text-[#F7F5F0]">
                    FAQ
                  </a>
                </li>
                <li>
                  <a href="#get-started" className="transition hover:text-[#F7F5F0]">
                    Get Avorlio
                  </a>
                </li>
                <li>
                  <a
                    href={LOGIN_URL}
                    className="transition hover:text-[#F7F5F0]"
                  >
                    Log in
                  </a>
                </li>
              </ul>
            </div>

            <div className="mt-8 sm:mt-0">
              <p className="font-mono text-xs uppercase tracking-wider text-[#F7F5F0] font-semibold">
                Legal & Source
              </p>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link href="/terms" className="transition hover:text-[#F7F5F0]">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="transition hover:text-[#F7F5F0]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="transition hover:text-[#F7F5F0]">
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com/barbaderuturaj/avorlio-source"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-[#F7F5F0]"
                  >
                    Source Code · AGPL-3.0
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:hello@avorlio.com"
                    className="transition hover:text-[#F7F5F0]"
                  >
                    hello@avorlio.com
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 3: Credibility & Identity */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0E1218] p-5">
              <p className="font-mono text-xs uppercase text-emerald-400 font-medium">
                Done-For-You Delivery
              </p>
              <p className="mt-2 text-xs text-[#9DA3AE] leading-relaxed">
                Avorlio configures custom business rules, intake flows, and Google Calendar sync directly for your HVAC business.
              </p>
              <div className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] text-[#646E7E]">
                No website rebuilding required.
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/[0.06] pt-8 text-xs text-[#646E7E]">
          <p>© 2026 Avorlio. All rights reserved.</p>
          <p>Built exclusively for US residential HVAC operators.</p>
        </div>
      </div>
    </footer>
  );
}
