import Link from "next/link";
import { SITE_CONFIG, SOCIAL_LINKS } from "@/lib/constants";
import { SocialBrandIcon } from "./CategoryIcon";

export function Footer() {
  return (
    <footer className="bg-[#050505] border-t border-white/10 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8 pb-12 border-b border-white/10">
          {/* Brand Summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center px-2.5 py-1 rounded border border-[#D90429]/60 bg-[#111111] font-display text-xs font-bold tracking-[0.18em] text-[#FF1E3C]">
                CXA
              </span>
              <span className="font-display text-base font-bold tracking-wider text-[#F7F7F7]">
                Code<span className="text-[#D90429]">Xa</span>{" "}
                <span className="text-[#D4D8DF] font-medium">Agency</span>
              </span>
            </div>
            <p className="text-xs text-[#A5A5A5] leading-relaxed max-w-sm">
              Artificial Intelligence, Software Development, Cybersecurity, and
              Technology Services. Headquartered in {SITE_CONFIG.headquarters}
              . Remote / Online operations across {SITE_CONFIG.operatingRegions}{" "}
              and beyond.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.ariaLabel}
                  className="w-9 h-9 rounded-lg bg-[#111111] border border-white/10 hover:border-[#FF1E3C]/60 flex items-center justify-center text-[#D4D8DF] hover:text-[#FF1E3C] transition-colors"
                >
                  <SocialBrandIcon id={s.id} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#F7F7F7] mb-3.5">
              Company
            </h3>
            <ul className="space-y-2 text-xs text-[#A5A5A5]">
              <li>
                <Link href="/#company-info" className="hover:text-[#FF1E3C]">
                  About CodeXa Agency
                </Link>
              </li>
              <li>
                <Link href="/#quick-actions" className="hover:text-[#FF1E3C]">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/#contact-form" className="hover:text-[#FF1E3C]">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/#directory" className="hover:text-[#FF1E3C]">
                  Leadership
                </Link>
              </li>
              <li>
                <a
                  href="https://store.codxa-agency.online"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FF1E3C]"
                >
                  Products
                </a>
              </li>
            </ul>
          </div>

          {/* Opportunities */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#F7F7F7] mb-3.5">
              Opportunities
            </h3>
            <ul className="space-y-2 text-xs text-[#A5A5A5]">
              <li>
                <a
                  href="https://apply.codxa-agency.online"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FF1E3C]"
                >
                  Internship Program
                </a>
              </li>
              <li>
                <a
                  href="https://careers.codxa-agency.online"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FF1E3C]"
                >
                  Careers
                </a>
              </li>
              <li>
                <a
                  href="https://partners.codxa-agency.online"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FF1E3C]"
                >
                  Partnerships
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#F7F7F7] mb-3.5">
              Support
            </h3>
            <ul className="space-y-2 text-xs text-[#A5A5A5]">
              <li>
                <Link href="/#contact-form" className="hover:text-[#FF1E3C]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[#FF1E3C]">
                  Help Center
                </Link>
              </li>
              <li>
                <a
                  href="https://dash.codxa-agency.online"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FF1E3C]"
                >
                  Client Portal
                </a>
              </li>
              <li>
                <a
                  href="https://support.codxa-agency.online"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FF1E3C]"
                >
                  Raise a Ticket
                </a>
              </li>
              <li>
                <Link href="/track" className="hover:text-[#FF1E3C]">
                  Track Enquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Security */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#F7F7F7] mb-3.5">
              Legal &amp; Security
            </h3>
            <ul className="space-y-2 text-xs text-[#A5A5A5]">
              <li>
                <Link href="/privacy-policy" className="hover:text-[#FF1E3C]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#FF1E3C]">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-[#FF1E3C]">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/security-policy" className="hover:text-[#FF1E3C]">
                  Security Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/responsible-disclosure"
                  className="hover:text-[#FF1E3C]"
                >
                  Responsible Disclosure
                </Link>
              </li>
              <li>
                <Link href="/system-status" className="hover:text-[#FF1E3C]">
                  System Status
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#777777]">
          <p>© 2026 CodeXa Agency. All Rights Reserved.</p>
          <div className="flex items-center gap-4 font-mono-tech text-[11px]">
            <a
              href={SITE_CONFIG.officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D4D8DF]"
            >
              codxa-agency.online
            </a>
            <span>·</span>
            <Link href="/admin" className="hover:text-[#FF1E3C]">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
