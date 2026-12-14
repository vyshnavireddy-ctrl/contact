"use client";

import { ExternalLink } from "lucide-react";
import { SOCIAL_LINKS } from "@/lib/constants";
import { SocialBrandIcon } from "./CategoryIcon";

export function SocialMediaSection() {
  return (
    <section
      id="social"
      className="py-16 sm:py-20 bg-[#070707] border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.22em] text-[#FF1E3C] uppercase">
              06 // OFFICIAL SOCIAL CHANNELS
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F7F7] mt-2">
              Connect Across Official Networks
            </h2>
          </div>
          <p className="text-sm text-[#A5A5A5] max-w-md">
            Follow CodeXa Agency announcements, open-source repositories, and
            community updates through our verified profiles.
          </p>
        </div>

        {/* Strictly verified profiles only (YouTube omitted until official channel is created) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.ariaLabel}
              className="group rounded-xl p-5 card-surface card-surface-hover flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1E3C]"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="w-11 h-11 rounded-lg bg-[#191919] border border-white/10 group-hover:border-[#FF1E3C]/50 flex items-center justify-center text-[#D4D8DF] group-hover:text-[#FF1E3C] transition-colors">
                  <SocialBrandIcon id={item.id} className="w-5 h-5" />
                </div>
                <ExternalLink
                  className="w-4 h-4 text-[#777777] group-hover:text-[#FF1E3C] transition-colors"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#F7F7F7]">
                  {item.name}
                </h3>
                <p className="font-mono-tech text-xs text-[#A5A5A5] mt-1 truncate">
                  {item.handle}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
