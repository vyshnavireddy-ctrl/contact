"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  MapPin,
  Globe,
  Cpu,
  Search,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";
import { NetworkParticles } from "./NetworkParticles";

export function HeroSection({
  onStartProject,
}: {
  onStartProject: () => void;
}) {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#050505] border-b border-white/10"
    >
      {/* Subtle animated red gradient backdrop & grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-tech-grid pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -top-40 left-1/4 w-[620px] h-[620px] rounded-full bg-radial from-[#63000F]/35 via-[#D90429]/10 to-transparent blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-48 right-1/6 w-[500px] h-[500px] rounded-full bg-radial from-[#B30718]/20 to-transparent blur-3xl pointer-events-none"
      />
      <NetworkParticles />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left main column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111111] border border-[#D90429]/45 font-mono-tech text-[11px] tracking-[0.22em] text-[#FF1E3C] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF1E3C] animate-pulse" />
                CONTACT / CONNECT
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A0A0A] border border-white/10 font-mono-tech text-[11px] text-[#D4D8DF]">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                REMOTE / ONLINE OPERATIONS
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.08] text-[#F7F7F7]">
                LET&apos;S BUILD SOMETHING{" "}
                <span className="bg-gradient-to-r from-[#D90429] via-[#FF1E3C] to-[#D4D8DF] bg-clip-text text-transparent">
                  TOGETHER.
                </span>
              </h1>
              <p className="font-display text-xs sm:text-sm tracking-[0.2em] text-[#D4D8DF] uppercase">
                YOUR VISION. OUR TECHNOLOGY. ENDLESS POSSIBILITIES.
              </p>
            </div>

            <p className="text-base sm:text-lg text-[#A5A5A5] max-w-2xl leading-relaxed">
              Have a project in mind, need technical support, or interested in
              collaborating with CodeXa Agency? Connect with our team and turn
              your ideas into meaningful digital solutions.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onStartProject}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-md bg-[#D90429] hover:bg-[#FF1E3C] text-[#F7F7F7] font-display text-xs sm:text-sm font-bold tracking-[0.12em] uppercase transition-all crimson-glow cursor-pointer"
              >
                Start a Project
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="https://wa.me/918897901413"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-md bg-[#111111] hover:bg-[#191919] border border-[#D4D8DF]/25 hover:border-[#FF1E3C]/60 text-[#F7F7F7] font-display text-xs sm:text-sm font-semibold tracking-[0.1em] uppercase transition-all"
              >
                <MessageCircle
                  className="w-4 h-4 text-[#10B981]"
                  aria-hidden="true"
                />
                Chat on WhatsApp
              </a>

              <Link
                href="/track"
                className="inline-flex items-center gap-2 px-4 py-3.5 text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] hover:text-[#FF1E3C] transition-colors"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                Track Existing Enquiry
              </Link>
            </div>
          </motion.div>

          {/* Right tactical telemetry panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-xl bg-[#0A0A0A]/90 backdrop-blur-xl border border-[#D4D8DF]/15 p-6 sm:p-7 shadow-2xl">
              <div className="absolute top-0 left-6 right-6 h-[2px] brand-gradient-line" />

              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                <div>
                  <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#777777] uppercase">
                    CHANNEL OVERVIEW
                  </p>
                  <h2 className="font-display text-sm font-bold text-[#F7F7F7] tracking-wider mt-1">
                    CODEXA COMMAND DESK
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#10B981]/10 border border-[#10B981]/30 font-mono-tech text-[10px] text-[#10B981]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  ONLINE
                </span>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-[#111111] border border-white/5">
                  <Cpu
                    className="w-4 h-4 text-[#FF1E3C] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#A5A5A5]">
                      Core Verticals
                    </p>
                    <p className="text-[#F7F7F7] font-medium mt-0.5">
                      Artificial Intelligence · Development · Cybersecurity
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-[#111111] border border-white/5">
                  <MapPin
                    className="w-4 h-4 text-[#D4D8DF] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#A5A5A5]">
                      Headquarters & Regions
                    </p>
                    <p className="text-[#F7F7F7] font-medium mt-0.5">
                      {SITE_CONFIG.headquarters}
                    </p>
                    <p className="text-xs text-[#A5A5A5] mt-0.5">
                      Operating in {SITE_CONFIG.operatingRegions} ·{" "}
                      {SITE_CONFIG.serviceAvailability}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-[#111111] border border-white/5">
                  <Globe
                    className="w-4 h-4 text-[#D4D8DF] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#A5A5A5]">
                      Official Domain
                    </p>
                    <a
                      href={SITE_CONFIG.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FF1E3C] hover:underline font-mono-tech text-xs mt-0.5 inline-block"
                    >
                      {SITE_CONFIG.officialWebsite}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-[#111111] border border-[#D90429]/25">
                  <ShieldCheck
                    className="w-4 h-4 text-[#FF1E3C] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#A5A5A5]">
                      Verified Reference Tracking
                    </p>
                    <p className="text-xs text-[#D4D8DF] mt-0.5">
                      Every validated enquiry receives a unique server-issued
                      reference ID (<span className="font-mono-tech text-[#FF1E3C]">CXA-YYYY-XXXXXX</span>) and routed department tracking.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
