import { PolicyPageShell } from "@/components/PolicyPageShell";

export default function TermsPage() {
  return (
    <PolicyPageShell
      badge="LEGAL // TERMS & CONDITIONS"
      title="Terms & Conditions"
      subtitle="Effective 2026 · CodeXa Agency"
    >
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          1. Use of the Contact Platform
        </h2>
        <p className="text-[#A5A5A5]">
          By submitting an enquiry or accessing CodeXa Agency portals, you agree
          to provide accurate contact details and refrain from automated abuse,
          spam submissions, or unauthorized probing of service infrastructure.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          2. Enquiries &amp; Project Quotations
        </h2>
        <p className="text-[#A5A5A5]">
          Submitting a project enquiry or quotation request does not constitute
          a binding contract or guaranteed pricing commitment. Formal scopes,
          deliverables, and commercial terms are agreed separately in writing.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          3. Jurisdiction
        </h2>
        <p className="text-[#A5A5A5]">
          CodeXa Agency operates from Narasaraopet, Palnadu, Andhra Pradesh,
          India, delivering remote and online services across Andhra Pradesh,
          Telangana, and global clients.
        </p>
      </section>
    </PolicyPageShell>
  );
}
