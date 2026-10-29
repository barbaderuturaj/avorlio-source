import React from "react";

export function BrandMark({
  size = 28,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="100" height="100" rx="22" fill="#0E1218" />
      <rect
        x="0.5"
        y="0.5"
        width="99"
        height="99"
        rx="21.5"
        stroke="#ffffff"
        strokeOpacity="0.1"
      />
      <path
        d="M50 17 L22 83 H36.5 L43 67 H57 L63.5 83 H78 L50 17 Z M50 43.5 L53.8 55 H46.2 L50 43.5 Z"
        fill="#F7F5F0"
      />
      <circle cx="76" cy="24" r="7.5" fill="#10B981" />
    </svg>
  );
}

export function BrandLogo({
  markSize = 28,
  className = "",
}: {
  markSize?: number;
  className?: string;
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark size={markSize} />
      <div className="flex flex-col">
        <span className="font-sans text-lg font-bold tracking-tight text-[#F7F5F0] leading-none">
          AVORLIO
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#9DA3AE] mt-0.5 leading-none">
          AI Front Office · HVAC
        </span>
      </div>
    </div>
  );
}
