"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { QUICK_CONTACT_ACTIONS, QuickActionItem } from "@/lib/constants";
import { ActionOrCategoryIcon } from "./CategoryIcon";

export function QuickActionsSection({
  bookingUrl,
  onSelectFormAction,
}: {
  bookingUrl: string;
  onSelectFormAction: (category: string, subjectPrefix?: string) => void;
}) {
  const handleAction = (item: QuickActionItem) => {
    if (item.type === "consultation") {
      if (bookingUrl) {
        window.open(bookingUrl, "_blank", "noopener,noreferrer");
        return;
      }
      onSelectFormAction(
        item.category || "General Enquiry",
        item.subjectPrefix || "Consultation Request: "
      );
      return;
    }
    if (item.type === "form" && item.category) {
      onSelectFormAction(item.category, item.subjectPrefix);
    }
  };

  return (
    <section
      id="quick-actions"
      className="py-16 sm:py-20 bg-[#070707] border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.22em] text-[#FF1E3C] uppercase">
              01 // QUICK CONTACT ACTIONS & PORTALS
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F7F7] mt-2">
              Direct Channels &amp; Official Portals
            </h2>
          </div>
          <p className="text-sm text-[#A5A5A5] max-w-md">
            Choose your direct action below to launch the pre-configured contact
            workflow or open an official CodeXa Agency portal.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {QUICK_CONTACT_ACTIONS.map((item, idx) => {
            const isSecurity = item.id === "report-security";
            const isWhatsapp = item.id === "chat-whatsapp";

            const cardBody = (
              <div className="flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center border ${
                        isSecurity
                          ? "bg-[#63000F]/35 border-[#FF1E3C]/50 text-[#FF1E3C]"
                          : isWhatsapp
                          ? "bg-[#10B981]/10 border-[#10B981]/35 text-[#10B981]"
                          : "bg-[#191919] border-[#D4D8DF]/15 text-[#D4D8DF] group-hover:text-[#FF1E3C] group-hover:border-[#D90429]/50"
                      } transition-colors`}
                    >
                      <ActionOrCategoryIcon
                        iconKey={item.iconKey}
                        className="w-5 h-5"
                      />
                    </div>
                    {item.tag && (
                      <span
                        className={`font-mono-tech text-[10px] tracking-[0.16em] px-2 py-0.5 rounded border ${
                          isSecurity
                            ? "border-[#FF1E3C]/40 bg-[#D90429]/15 text-[#FF1E3C]"
                            : "border-white/10 bg-[#0A0A0A] text-[#A5A5A5]"
                        }`}
                      >
                        {item.tag}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#F7F7F7] group-hover:text-[#FF1E3C] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#A5A5A5] leading-relaxed mt-1.5">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between font-mono-tech text-[11px] text-[#D4D8DF] group-hover:text-[#F7F7F7]">
                  <span>
                    {item.type === "external" ||
                    (item.type === "consultation" && bookingUrl)
                      ? "OPEN PORTAL"
                      : "PREFILL FORM"}
                  </span>
                  {item.type === "external" ||
                  (item.type === "consultation" && bookingUrl) ? (
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#FF1E3C]" aria-hidden="true" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 text-[#FF1E3C]" aria-hidden="true" />
                  )}
                </div>
              </div>
            );

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
              >
                {item.type === "external" && item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block h-full rounded-xl p-5 card-surface card-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1E3C]"
                  >
                    {cardBody}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAction(item)}
                    className={`group block w-full text-left h-full rounded-xl p-5 card-surface card-surface-hover cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1E3C] ${
                      isSecurity ? "border-[#D90429]/35" : ""
                    }`}
                  >
                    {cardBody}
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
