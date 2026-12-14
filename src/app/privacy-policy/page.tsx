import { PolicyPageShell } from "@/components/PolicyPageShell";

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageShell
      badge="LEGAL // PRIVACY POLICY"
      title="Privacy Policy"
      subtitle="Effective 2026 · CodeXa Agency"
    >
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          1. Information We Collect
        </h2>
        <p className="text-[#A5A5A5]">
          When you submit an enquiry through the CodeXa Agency Contact &amp;
          Connect platform, we collect the details you provide: full name, email
          address, mobile or WhatsApp number, optional organization name,
          country, selected enquiry category, subject, budget preference,
          preferred contact method, message contents, and any supporting files
          you attach.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          2. How Your Data Is Used
        </h2>
        <p className="text-[#A5A5A5]">
          Submitted information is used solely to review, route, respond to, and
          track your enquiry under a unique Reference ID, prevent spam or
          automated abuse, and maintain internal audit trails for authorized
          CodeXa Agency personnel.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          3. Attachment Storage &amp; Access Controls
        </h2>
        <p className="text-[#A5A5A5]">
          Uploaded attachments are validated server-side and stored in private
          non-public storage accessible only to authenticated staff with
          appropriate permissions. Security vulnerability reports are subject to
          restricted role-based access controls.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-base font-bold text-[#F7F7F7]">
          4. Contact for Privacy Requests
        </h2>
        <p className="text-[#A5A5A5]">
          For questions, corrections, or deletion requests regarding your
          submitted contact records, email{" "}
          <a
            href="mailto:contact@codxa-agency.online"
            className="text-[#FF1E3C] hover:underline font-mono-tech"
          >
            contact@codxa-agency.online
          </a>
          .
        </p>
      </section>
    </PolicyPageShell>
  );
}
