"use client";

import {
  MapPin,
  Globe,
  Compass,
  Wifi,
  Cpu,
  ExternalLink,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export function CompanyLocationSection() {
  const { lat, lng } = SITE_CONFIG.mapCoords;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.045}%2C${lat - 0.035}%2C${lng + 0.045}%2C${lat + 0.035}&layer=mapnik&marker=${lat}%2C${lng}`;

  return (
    <section
      id="company-info"
      className="py-16 sm:py-20 bg-[#050505] border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="font-mono-tech text-xs tracking-[0.22em] text-[#FF1E3C] uppercase">
            05 // OFFICIAL COMPANY &amp; LOCATION
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F7F7] mt-2">
            Headquarters &amp; Service Operations
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Official Info Card */}
          <div className="lg:col-span-5 rounded-2xl card-surface p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#777777] uppercase">
                    CORPORATE PROFILE
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#F7F7F7] mt-1">
                    {SITE_CONFIG.companyName}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#10B981]/10 border border-[#10B981]/30 font-mono-tech text-[10px] text-[#10B981]">
                  <Wifi className="w-3 h-3" aria-hidden="true" />
                  REMOTE / ONLINE
                </span>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-5 h-5 text-[#FF1E3C] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase text-[#A5A5A5]">
                      Headquarters
                    </p>
                    <p className="text-[#F7F7F7] font-medium mt-0.5">
                      {SITE_CONFIG.headquarters}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Compass
                    className="w-5 h-5 text-[#D4D8DF] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase text-[#A5A5A5]">
                      Operating Regions
                    </p>
                    <p className="text-[#F7F7F7] font-medium mt-0.5">
                      {SITE_CONFIG.operatingRegions}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Cpu
                    className="w-5 h-5 text-[#D4D8DF] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase text-[#A5A5A5]">
                      Core Verticals
                    </p>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {SITE_CONFIG.verticals.map((v) => (
                        <span
                          key={v}
                          className="px-2.5 py-1 rounded bg-[#191919] border border-white/10 font-mono-tech text-xs text-[#D4D8DF]"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe
                    className="w-5 h-5 text-[#D4D8DF] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase text-[#A5A5A5]">
                      Official Website
                    </p>
                    <a
                      href={SITE_CONFIG.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FF1E3C] hover:underline font-mono-tech text-xs mt-0.5 inline-flex items-center gap-1"
                    >
                      {SITE_CONFIG.officialWebsite}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3">
              <a
                href={SITE_CONFIG.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#D90429] hover:bg-[#FF1E3C] text-[#F7F7F7] font-display text-xs font-bold tracking-wider uppercase transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                Get Directions
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Interactive Map Centered on Narasaraopet */}
          <div className="lg:col-span-7 rounded-2xl card-surface overflow-hidden flex flex-col min-h-[340px]">
            <div className="px-5 py-3 bg-[#0A0A0A] border-b border-white/10 flex items-center justify-between text-xs font-mono-tech">
              <span className="text-[#D4D8DF]">
                MAP // NARASARAOPET, PALNADU, ANDHRA PRADESH
              </span>
              <span className="text-[#777777]">16.2360° N, 80.0490° E</span>
            </div>
            <div className="relative flex-1 bg-[#0A0A0A]">
              <iframe
                title="CodeXa Agency Location — Narasaraopet, Andhra Pradesh, India"
                src={osmEmbedUrl}
                className="w-full h-full min-h-[300px] border-0 grayscale contrast-125 invert-[0.9] hue-rotate-180"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
