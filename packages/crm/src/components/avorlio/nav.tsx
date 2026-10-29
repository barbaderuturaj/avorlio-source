"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BrandLogo } from "./brand-mark";

const DEMO_URL = "https://app.avorlio.com/w/golden-hvac-test";
const LOGIN_URL = "https://app.avorlio.com/login";

export function MarketingNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        isScrolled
          ? "border-b border-white/[0.08] bg-[#080A0E]/85 backdrop-blur-md shadow-lg shadow-black/20"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 sm:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080A0E] rounded-lg"
          aria-label="Avorlio Homepage"
        >
          <BrandLogo markSize={30} />
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#9DA3AE]"
          aria-label="Primary Navigation"
        >
          <a
            href="#how-it-works"
            className="transition-colors hover:text-[#F7F5F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded px-1.5 py-1"
          >
            How it works
          </a>
          <a
            href={DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F7F5F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded px-1.5 py-1"
          >
            <span>HVAC experience</span>
            <span className="inline-block rounded-full bg-emerald-400/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-400/20">
              Live demo
            </span>
          </a>
          <a
            href="#faq"
            className="transition-colors hover:text-[#F7F5F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded px-1.5 py-1"
          >
            FAQ
          </a>
        </nav>

        {/* Desktop Action CTAs */}
        <div className="hidden md:flex items-center gap-3.5">
          <a
            href={LOGIN_URL}
            className="px-3.5 py-2 text-sm font-medium text-[#9DA3AE] transition-colors hover:text-[#F7F5F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg"
          >
            Log in
          </a>
          <a
            href="#get-started"
            className="inline-flex items-center justify-center rounded-xl bg-[#F7F5F0] px-4.5 py-2.5 text-sm font-semibold text-[#080A0E] shadow-sm transition-all hover:bg-white hover:shadow-emerald-500/10 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-[0.98]"
          >
            Get Avorlio
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-[#9DA3AE] transition hover:bg-white/5 hover:text-white md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {mobileMenuOpen ? (
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.75"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.75"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 top-20 z-40 bg-[#080A0E]/95 backdrop-blur-xl md:hidden transition-all duration-300"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex flex-col h-[calc(100vh-5rem)] justify-between px-6 py-8 border-t border-white/10 overflow-y-auto">
            <nav className="flex flex-col space-y-6 text-lg font-medium text-[#F7F5F0]">
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 transition-colors hover:text-emerald-400"
              >
                How it works
              </a>
              <a
                href={DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 transition-colors hover:text-emerald-400"
              >
                <span>HVAC experience</span>
                <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-400/20">
                  Live demo
                </span>
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 transition-colors hover:text-emerald-400"
              >
                FAQ
              </a>
              <a
                href={LOGIN_URL}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[#9DA3AE] hover:text-[#F7F5F0]"
              >
                Log in
              </a>
            </nav>

            <div className="pt-6 border-t border-white/10 flex flex-col gap-3">
              <a
                href="#get-started"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex w-full items-center justify-center rounded-xl bg-[#F7F5F0] py-3.5 text-center text-base font-semibold text-[#080A0E] shadow-sm transition hover:bg-white"
              >
                Get Avorlio
              </a>
              <p className="text-center text-xs text-[#646E7E]">
                US Residential HVAC Only · Done-For-You
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
