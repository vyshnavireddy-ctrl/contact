import { PolicyPageShell } from "@/components/PolicyPageShell";

export default function SecurityPolicyPage() {
  return (
    <PolicyPageShell
      badge="SECURITY // SECURITY POLICY"
      title="Security Policy"
      subtitle="Effective 2026 · CodeXa Agency"
    >
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          1. Platform Protection Measures
        </h2>
        <p className="text-[#A5A5A5]">
          CodeXa Agency enforces server-side input validation, rate limiting,
          bot verification, cryptographic session management, role-based access
          control, audit logging, and private attachment isolation outside
          publicly served directories.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          2. Restricted Vulnerability Handling
        </h2>
        <p className="text-[#A5A5A5]">
          Enquiries categorized under &quot;Security Vulnerability Reports&quot;
          are automatically isolated under restricted visibility so only
          authorized security officers and primary administrators can review
          technical disclosures and attachments.
        </p>
      </section>
    </PolicyPageShell>
  );
}
