"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  ShieldCheck,
  Clock,
  AlertCircle,
  Loader2,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface TrackedEnquiry {
  referenceId: string;
  status: string;
  category: string;
  subject: string;
  departmentName: string;
  preferredMethod: string;
  isRestricted: boolean;
  createdAt: string;
  updatedAt: string;
  timeline: Array<{
    id: string;
    action: string;
    status: string | null;
    message: string;
    createdAt: string;
  }>;
}

const STATUS_BADGE: Record<string, string> = {
  PENDING: "border-[#D4D8DF]/30 bg-[#191919] text-[#D4D8DF]",
  IN_PROGRESS: "border-[#FF1E3C]/45 bg-[#D90429]/15 text-[#FF1E3C]",
  RESOLVED: "border-[#10B981]/45 bg-[#10B981]/10 text-[#10B981]",
  CLOSED: "border-white/15 bg-[#0A0A0A] text-[#A5A5A5]",
};

function TrackPortalInner() {
  const searchParams = useSearchParams();
  const [referenceId, setReferenceId] = useState(
    () => searchParams.get("ref")?.toUpperCase() || ""
  );
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedEnquiry | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceId: referenceId.trim().toUpperCase(),
          email: email.trim().toLowerCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to locate enquiry.");
      } else {
        setResult(data as TrackedEnquiry);
      }
    } catch {
      setError("Network error while checking enquiry status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#A5A5A5] hover:text-[#FF1E3C] mb-8 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        Back to Contact Platform
      </Link>

      <div className="rounded-2xl bg-[#111111] border border-white/15 overflow-hidden shadow-2xl">
        <div className="h-[3px] w-full brand-gradient-line" />
        <div className="p-6 sm:p-10 space-y-8">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.22em] text-[#FF1E3C] uppercase">
              VERIFIED CUSTOMER PORTAL // TRACKING
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F7F7] mt-2">
              Track Your Enquiry Status
            </h1>
            <p className="text-sm text-[#A5A5A5] mt-2">
              Enter your unique Reference ID and the email address used during
              submission to verify access and view your request status.
            </p>
          </div>

          <form onSubmit={handleTrack} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="track-ref"
                  className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                >
                  Reference ID <span className="text-[#FF1E3C]">*</span>
                </label>
                <input
                  id="track-ref"
                  type="text"
                  required
                  placeholder="CXA-2026-000001"
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:outline-none text-sm font-mono-tech text-[#F7F7F7] placeholder:text-[#777777]"
                />
              </div>

              <div>
                <label
                  htmlFor="track-email"
                  className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                >
                  Submitted Email <span className="text-[#FF1E3C]">*</span>
                </label>
                <input
                  id="track-email"
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7] placeholder:text-[#777777]"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-[#63000F]/30 border border-[#FF1E3C]/50 p-3.5 flex items-center gap-2.5 text-xs text-[#F7F7F7]"
              >
                <AlertCircle className="w-4 h-4 text-[#FF1E3C] shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D90429] hover:bg-[#FF1E3C] disabled:opacity-60 text-[#F7F7F7] font-display text-xs font-bold tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  VERIFYING...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  CHECK STATUS
                </>
              )}
            </button>
          </form>

          {result && (
            <div className="pt-6 border-t border-white/10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-[11px] text-[#777777] uppercase">
                    VERIFIED REFERENCE
                  </p>
                  <h2 className="font-mono-tech text-xl font-bold text-[#FF1E3C] mt-0.5">
                    {result.referenceId}
                  </h2>
                </div>
                <span
                  className={`font-mono-tech text-xs px-3 py-1 rounded border ${
                    STATUS_BADGE[result.status] || STATUS_BADGE.PENDING
                  }`}
                >
                  {result.status.replace("_", " ")}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-lg bg-[#0A0A0A] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] text-[#777777] uppercase">
                    Category &amp; Department
                  </p>
                  <p className="text-[#F7F7F7] font-medium mt-1">
                    {result.category}
                  </p>
                  <p className="text-[#A5A5A5] mt-0.5">
                    Routed to: {result.departmentName}
                  </p>
                </div>

                <div className="rounded-lg bg-[#0A0A0A] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] text-[#777777] uppercase">
                    Subject &amp; Channel
                  </p>
                  <p className="text-[#F7F7F7] font-medium mt-1">
                    {result.subject}
                  </p>
                  <p className="text-[#A5A5A5] mt-0.5">
                    Preferred Contact: {result.preferredMethod}
                  </p>
                </div>
              </div>

              {result.isRestricted && (
                <div className="rounded-lg bg-[#63000F]/20 border border-[#FF1E3C]/40 p-4 flex items-start gap-2.5 text-xs text-[#D4D8DF]">
                  <ShieldCheck className="w-4 h-4 text-[#FF1E3C] shrink-0 mt-0.5" />
                  <span>
                    Restricted Security Submission: Sensitive technical contents
                    are masked here for your protection.
                  </span>
                </div>
              )}

              <div>
                <h3 className="font-display text-sm font-bold text-[#F7F7F7] uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#FF1E3C]" />
                  Public Status Timeline
                </h3>
                <div className="space-y-3">
                  {result.timeline.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg bg-[#0A0A0A] border border-white/10 p-4 flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                      <div className="flex-1 text-xs">
                        <p className="text-[#F7F7F7] font-medium">
                          {item.message}
                        </p>
                        <p className="font-mono-tech text-[10px] text-[#777777] mt-1">
                          {new Date(item.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#050505]">
      <Navbar />
      <main className="flex-1 py-14 sm:py-20">
        <Suspense
          fallback={
            <div className="max-w-3xl mx-auto px-4 text-center py-20 font-mono-tech text-xs text-[#A5A5A5]">
              Loading Enquiry Tracking Portal...
            </div>
          }
        >
          <TrackPortalInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
