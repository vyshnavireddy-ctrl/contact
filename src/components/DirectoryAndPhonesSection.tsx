"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  Copy,
  Check,
  MessageCircle,
  ShieldAlert,
  ExternalLink,
} from "lucide-react";
import { PHONE_CONTACTS, PUBLIC_OFFICIAL_EMAILS } from "@/lib/constants";

export function DirectoryAndPhonesSection() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  return (
    <section
      id="directory"
      className="py-16 sm:py-20 bg-[#050505] border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Department Contact Directory */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono-tech text-xs tracking-[0.22em] text-[#FF1E3C] uppercase">
                02 // DEPARTMENT CONTACT DIRECTORY
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F7F7] mt-2">
                Official Verified Email Channels
              </h2>
            </div>
            <p className="text-sm text-[#A5A5A5] max-w-lg">
              Direct official department email addresses supplied by CodeXa
              Agency. Specialized departmental enquiries submitted via the form
              route automatically to verified desks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PUBLIC_OFFICIAL_EMAILS.map((entry, idx) => {
              const isSecurity = entry.id === "security";
              const isCopied = copiedId === entry.id;
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className={`rounded-xl p-5 card-surface card-surface-hover flex flex-col justify-between ${
                    isSecurity ? "border-[#D90429]/40" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.16em] px-2.5 py-0.5 rounded border ${
                          isSecurity
                            ? "border-[#FF1E3C]/45 bg-[#D90429]/15 text-[#FF1E3C]"
                            : "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
                        }`}
                      >
                        {isSecurity ? (
                          <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                        )}
                        {entry.badge}
                      </span>
                      <span className="font-mono-tech text-[10px] text-[#777777]">
                        {entry.role}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-[#F7F7F7]">
                      {entry.department}
                    </h3>
                    <p className="text-xs text-[#A5A5A5] mt-1.5 leading-relaxed">
                      {entry.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <a
                      href={`mailto:${entry.email}`}
                      className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#D4D8DF] hover:text-[#FF1E3C] transition-colors truncate"
                    >
                      <Mail
                        className="w-3.5 h-3.5 text-[#D90429] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{entry.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(entry.id, entry.email)}
                      aria-label={`Copy ${entry.email}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#191919] hover:bg-[#222222] border border-white/10 text-[11px] font-mono-tech text-[#D4D8DF] shrink-0 cursor-pointer transition-colors"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-[#10B981]" aria-hidden="true" />
                          <span className="text-[#10B981]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Phone & WhatsApp Contact Cards */}
        <div>
          <div className="mb-8">
            <p className="font-mono-tech text-xs tracking-[0.22em] text-[#FF1E3C] uppercase">
              03 // PHONE &amp; WHATSAPP DESK
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F7F7] mt-2">
              Direct Voice &amp; Messaging Lines
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PHONE_CONTACTS.map((phone) => {
              const isCopied = copiedId === phone.id;
              const isWhatsappPrimary = phone.id === "official-whatsapp";
              return (
                <div
                  key={phone.id}
                  className="rounded-xl p-6 card-surface card-surface-hover flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center border ${
                          isWhatsappPrimary
                            ? "bg-[#10B981]/10 border-[#10B981]/35 text-[#10B981]"
                            : "bg-[#191919] border-[#D4D8DF]/15 text-[#FF1E3C]"
                        }`}
                      >
                        {isWhatsappPrimary ? (
                          <MessageCircle className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <Phone className="w-5 h-5" aria-hidden="true" />
                        )}
                      </div>
                      <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[#777777] uppercase">
                        INDIA (+91)
                      </span>
                    </div>

                    <h3 className="font-display text-sm font-bold text-[#F7F7F7]">
                      {phone.title}
                    </h3>
                    <p className="font-mono-tech text-lg sm:text-xl font-semibold text-[#D4D8DF] mt-2">
                      {phone.displayNumber}
                    </p>
                    <p className="text-xs text-[#A5A5A5] mt-1.5">
                      {phone.note}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
                    <a
                      href={phone.telHref}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#D90429] hover:bg-[#FF1E3C] text-[#F7F7F7] font-mono-tech text-xs transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      Call Now
                    </a>

                    {phone.whatsappHref && (
                      <a
                        href={phone.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/40 text-[#10B981] font-mono-tech text-xs transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        WhatsApp
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopy(phone.id, phone.displayNumber)}
                      aria-label={`Copy phone number ${phone.displayNumber}`}
                      className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#191919] hover:bg-[#222222] border border-white/10 text-[#D4D8DF] font-mono-tech text-xs cursor-pointer transition-colors"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                          <span className="text-[#10B981]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
