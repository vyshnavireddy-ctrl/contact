import Link from "next/link";
import { PolicyPageShell } from "@/components/PolicyPageShell";

export default function ResponsibleDisclosurePage() {
  return (
    <PolicyPageShell
      badge="SECURITY // RESPONSIBLE DISCLOSURE"
      title="Responsible Disclosure Policy"
      subtitle="Security Vulnerability Reporting Guidelines · CodeXa Agency"
    >
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          1. How to Report a Vulnerability
        </h2>
        <p className="text-[#A5A5A5]">
          If you discover a potential security issue affecting CodeXa Agency
          websites, portals, or services, report it confidentially via the{" "}
          <Link href="/#contact-form" className="text-[#FF1E3C] hover:underline">
            Contact Form
          </Link>{" "}
          using the &quot;Security Vulnerability Reports&quot; category, or email{" "}
          <a
            href="mailto:security@codxa-agency.online"
            className="text-[#FF1E3C] hover:underline font-mono-tech"
          >
            security@codxa-agency.online
          </a>
          .
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          2. Confidentiality &amp; Testing Rules
        </h2>
        <p className="text-[#A5A5A5]">
          Please refrain from accessing or modifying other users&apos; data,
          performing denial-of-service testing, or publicly disclosing details
          before remediation. Submitted reports are never published publicly.
        </p>
      </section>
    </PolicyPageShell>
  );
}
