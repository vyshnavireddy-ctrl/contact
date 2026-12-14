"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#050505]/90 backdrop-blur-xl border-b border-[#D4D8DF]/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)]"
          : "bg-[#050505]/75 backdrop-blur-md border-b border-white/5"
      }`}
    >
      <div className="h-[2px] w-full brand-gradient-line" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Clean text-based CodeXa Agency logo without inventing an official graphic asset */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1E3C] rounded-md px-1 py-1"
          aria-label="CodeXa Agency Home"
        >
          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded border border-[#D90429]/60 bg-[#111111] font-display text-xs font-bold tracking-[0.18em] text-[#FF1E3C] group-hover:border-[#FF1E3C] transition-colors">
            CXA
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-base sm:text-lg font-bold tracking-wider text-[#F7F7F7]">
              Code<span className="text-[#D90429]">Xa</span>{" "}
              <span className="text-[#D4D8DF] font-medium">Agency</span>
            </span>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#777777] uppercase mt-0.5 hidden sm:block">
              AI · SOFTWARE · CYBERSECURITY
            </span>
          </span>
        </Link>
      </div>
    </header>
  );
}
