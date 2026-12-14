import { PolicyPageShell } from "@/components/PolicyPageShell";

export default function RefundPolicyPage() {
  return (
    <PolicyPageShell
      badge="LEGAL // REFUND POLICY"
      title="Refund Policy"
      subtitle="Effective 2026 · CodeXa Agency"
    >
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          1. Service &amp; Project Engagements
        </h2>
        <p className="text-[#A5A5A5]">
          Refund eligibility for software development, AI, cybersecurity, and
          consulting engagements is governed by the milestone and payment terms
          defined in the applicable client agreement or invoice.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          2. Store &amp; Product Enquiries
        </h2>
        <p className="text-[#A5A5A5]">
          For billing questions or refund requests related to CodeXa products or
          active engagements, submit an enquiry under &quot;Billing &amp;
          Payments&quot; or contact{" "}
          <a
            href="mailto:contact@codxa-agency.online"
            className="text-[#FF1E3C] hover:underline font-mono-tech"
          >
            contact@codxa-agency.online
          </a>{" "}
          with your Reference ID or invoice details.
        </p>
      </section>
    </PolicyPageShell>
  );
}
