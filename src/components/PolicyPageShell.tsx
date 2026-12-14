import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function PolicyPageShell({
  badge,
  title,
  subtitle,
  children,
}: {
  badge: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#050505]">
      <Navbar />
      <main className="flex-1 py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#A5A5A5] hover:text-[#FF1E3C] mb-8 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Contact Platform
          </Link>

          <div className="rounded-2xl bg-[#111111] border border-white/10 overflow-hidden shadow-2xl">
            <div className="h-[3px] w-full brand-gradient-line" />
            <div className="p-6 sm:p-10 space-y-6">
              <div className="border-b border-white/10 pb-6">
                <p className="font-mono-tech text-xs tracking-[0.2em] text-[#FF1E3C] uppercase">
                  {badge}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#F7F7F7] mt-2">
                  {title}
                </h1>
                <p className="text-sm text-[#A5A5A5] mt-2">{subtitle}</p>
              </div>
              <div className="space-y-6 text-sm text-[#D4D8DF] leading-relaxed">
                {children}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
