import { prisma } from "./prisma";
import { hashPassword } from "./auth";
import { DEFAULT_BUDGET_OPTIONS } from "./constants";

const INITIAL_DEPARTMENTS = [
  // Verified official addresses
  {
    slug: "general",
    name: "General Enquiries",
    description: "Primary contact desk and fallback routing for unverified departments.",
    email: "contact@codxa-agency.online",
    isVerified: true,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "founder",
    name: "Founder & Executive Enquiries",
    description: "Leadership and executive-level business correspondence.",
    email: "ashu@codxa-agency.online",
    isVerified: true,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "internship",
    name: "Internship Department",
    description: "Internship applications, onboarding, and intern support.",
    email: "internship@codxa-agency.online",
    isVerified: true,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "support",
    name: "Customer & Technical Support",
    description: "Existing client technical support and bug reports.",
    email: "support@codxa-agency.online",
    isVerified: true,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "security",
    name: "Security & Vulnerability Reports",
    description: "Restricted channel for security disclosures and cybersecurity services.",
    email: "security@codxa-agency.online",
    isVerified: true,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: true,
  },
  // Proposed addresses (isVerified: false -> always routes to fallbackEmail until confirmed & verified in Admin)
  {
    slug: "hr",
    name: "Human Resources (Proposed)",
    description: "Proposed HR channel. Routes to general contact until verified.",
    email: "hr@codxa-agency.online",
    isVerified: false,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "partners",
    name: "Business Partnerships (Proposed)",
    description: "Proposed partnerships channel. Routes to general contact until verified.",
    email: "partners@codxa-agency.online",
    isVerified: false,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "billing",
    name: "Billing & Payments (Proposed)",
    description: "Proposed billing channel. Routes to general contact until verified.",
    email: "billing@codxa-agency.online",
    isVerified: false,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "careers",
    name: "Careers (Proposed)",
    description: "Proposed careers channel. Routes to general contact until verified.",
    email: "careers@codxa-agency.online",
    isVerified: false,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "projects",
    name: "Client Projects (Proposed)",
    description: "Proposed project intake channel. Routes to general contact until verified.",
    email: "projects@codxa-agency.online",
    isVerified: false,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "store",
    name: "Store Support (Proposed)",
    description: "Proposed store support channel. Routes to general contact until verified.",
    email: "store@codxa-agency.online",
    isVerified: false,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "developers",
    name: "Developer Support (Proposed)",
    description: "Proposed developer/IDE support channel. Routes to general contact until verified.",
    email: "developers@codxa-agency.online",
    isVerified: false,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
  {
    slug: "legal",
    name: "Legal & Compliance (Proposed)",
    description: "Proposed legal compliance channel. Routes to general contact until verified.",
    email: "legal@codxa-agency.online",
    isVerified: false,
    fallbackEmail: "contact@codxa-agency.online",
    isRestricted: false,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureDatabaseSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  for (const dept of INITIAL_DEPARTMENTS) {
    await prisma.department.upsert({
      where: { slug: dept.slug },
      update: {},
      create: dept,
    });
  }

  const existingSuperAdmin = await prisma.staff.findFirst({
    where: { role: "SUPER_ADMIN" },
  });

  if (!existingSuperAdmin) {
    const email =
      process.env.ADMIN_BOOTSTRAP_EMAIL?.trim() || "admin@codxa-agency.online";
    const password =
      process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim() || "CodeXa@Admin2026!";
    const name =
      process.env.ADMIN_BOOTSTRAP_NAME?.trim() || "CodeXa Chief Administrator";

    const passwordHash = await hashPassword(password);
    const generalDept = await prisma.department.findUnique({
      where: { slug: "general" },
    });

    await prisma.staff.upsert({
      where: { email },
      update: {},
      create: {
        name,
        email,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
        departmentId: generalDept?.id ?? null,
      },
    });
  }

  const defaultSettings: Array<{ key: string; value: string }> = [
    {
      key: "budget_options",
      value: JSON.stringify(DEFAULT_BUDGET_OPTIONS),
    },
    {
      key: "expected_response_notice",
      value: JSON.stringify(""),
    },
    {
      key: "booking_url",
      value: JSON.stringify(process.env.NEXT_PUBLIC_BOOKING_URL || ""),
    },
    {
      key: "max_upload_size_mb",
      value: JSON.stringify(Number(process.env.MAX_UPLOAD_SIZE_MB || "10")),
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }
}
