"use client";

import { useEffect, useState } from "react";
import { RefreshCw, CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { PolicyPageShell } from "@/components/PolicyPageShell";

interface HealthPayload {
  status: string;
  checkedAt: string;
  services: {
    contactIntakeApi: { status: string };
    database: { status: string };
    privateStorage: { status: string };
    emailDelivery: { status: string; note: string };
  };
}

export default function SystemStatusPage() {
  const [data, setData] = useState<HealthPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const loadHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/health", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (active && payload) setData(payload);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <PolicyPageShell
      badge="TELEMETRY // LIVE SYSTEM STATUS"
      title="Platform System Status"
      subtitle="Real-time operational diagnostics for CodeXa Agency Contact & Connect services"
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          {data?.status === "OPERATIONAL" ? (
            <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-[#FF1E3C]" />
          )}
          <span className="font-display text-sm font-bold text-[#F7F7F7]">
            Overall Status: {loading ? "CHECKING..." : data?.status || "UNKNOWN"}
          </span>
        </div>
        <button
          type="button"
          onClick={loadHealth}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#191919] hover:bg-[#222222] border border-white/10 font-mono-tech text-xs text-[#D4D8DF] cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              name: "Contact Intake & Tracking API",
              status: data.services.contactIntakeApi.status,
              ok: data.services.contactIntakeApi.status === "OPERATIONAL",
            },
            {
              name: "Primary Database Storage",
              status: data.services.database.status,
              ok: data.services.database.status === "OPERATIONAL",
            },
            {
              name: "Private Attachment Vault",
              status: data.services.privateStorage.status,
              ok: data.services.privateStorage.status === "OPERATIONAL",
            },
            {
              name: "SMTP Email Transport",
              status: data.services.emailDelivery.status,
              ok: data.services.emailDelivery.status === "CONFIGURED",
              note: data.services.emailDelivery.note,
            },
          ].map((svc) => (
            <div
              key={svc.name}
              className="rounded-xl bg-[#0A0A0A] border border-white/10 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-bold text-[#F7F7F7]">
                  {svc.name}
                </span>
                <span
                  className={`font-mono-tech text-[10px] px-2 py-0.5 rounded border ${
                    svc.ok
                      ? "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
                      : "border-[#D90429]/40 bg-[#D90429]/10 text-[#FF1E3C]"
                  }`}
                >
                  {svc.status}
                </span>
              </div>
              {svc.note && (
                <p className="text-xs text-[#A5A5A5] flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#D4D8DF] shrink-0 mt-0.5" />
                  {svc.note}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {data && (
        <p className="font-mono-tech text-[11px] text-[#777777]">
          Last checked: {data.checkedAt}
        </p>
      )}
    </PolicyPageShell>
  );
}
