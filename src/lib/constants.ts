export const SITE_CONFIG = {
  companyName: "CodeXa Agency",
  tagline: "YOUR VISION. OUR TECHNOLOGY. ENDLESS POSSIBILITIES.",
  officialWebsite: process.env.NEXT_PUBLIC_OFFICIAL_WEBSITE || "https://codxa-agency.online",
  headquarters: "Narasaraopet, Palnadu, Andhra Pradesh, India",
  operatingRegions: "Andhra Pradesh and Telangana",
  serviceAvailability: "Remote / Online",
  verticals: ["Artificial Intelligence", "Development", "Cybersecurity"] as const,
  mapCoords: {
    lat: 16.236,
    lng: 80.049,
  },
  directionsUrl:
    "https://www.google.com/maps/search/?api=1&query=Narasaraopet,Palnadu,Andhra+Pradesh,India",
  routes: {
    about: process.env.NEXT_PUBLIC_ABOUT_URL || "#company-info",
    services: process.env.NEXT_PUBLIC_SERVICES_URL || "#quick-actions",
    support: process.env.NEXT_PUBLIC_SUPPORT_URL || "https://support.codxa-agency.online",
    careers: process.env.NEXT_PUBLIC_CAREERS_URL || "https://careers.codxa-agency.online",
    booking: process.env.NEXT_PUBLIC_BOOKING_URL || "",
  },
} as const;

export interface OfficialEmailEntry {
  id: string;
  department: string;
  role: string;
  email: string;
  description: string;
  badge: string;
}

/**
 * Strictly verified, publicly supplied official email addresses.
 * Automated notifications (notifications@codxa-agency.online) are intentionally
 * omitted from the public directory per company rules.
 */
export const PUBLIC_OFFICIAL_EMAILS: OfficialEmailEntry[] = [
  {
    id: "founder",
    department: "Founder & Executive Enquiries",
    role: "Leadership & Strategic Initiatives",
    email: "ashu@codxa-agency.online",
    description: "Direct executive channel for strategic initiatives, key accounts, and leadership correspondence.",
    badge: "VERIFIED OFFICIAL",
  },
  {
    id: "general",
    department: "General Enquiries",
    role: "Primary Contact Desk",
    email: "contact@codxa-agency.online",
    description: "Primary inbox for general questions, service enquiries, and initial project discussions.",
    badge: "VERIFIED OFFICIAL",
  },
  {
    id: "internship",
    department: "Internship Department",
    role: "Training & Academic Programs",
    email: "internship@codxa-agency.online",
    description: "Official channel for internship applications, cohort updates, and intern program queries.",
    badge: "VERIFIED OFFICIAL",
  },
  {
    id: "support",
    department: "Customer & Technical Support",
    role: "Client Assistance & Operations",
    email: "support@codxa-agency.online",
    description: "Dedicated desk for existing client support, product assistance, and technical troubleshooting.",
    badge: "VERIFIED OFFICIAL",
  },
  {
    id: "security",
    department: "Security & Vulnerability Reports",
    role: "Responsible Disclosure Desk",
    email: "security@codxa-agency.online",
    description: "Confidential security channel for vulnerability disclosures, incident reports, and security notices.",
    badge: "RESTRICTED CHANNEL",
  },
];

export const PHONE_CONTACTS = [
  {
    id: "founder-phone",
    title: "Founder — Business Enquiries",
    displayNumber: "+91 88979 01413",
    telHref: "tel:+918897901413",
    whatsappHref: "https://wa.me/918897901413",
    note: "Project discussions & executive business enquiries",
  },
  {
    id: "official-whatsapp",
    title: "Official WhatsApp",
    displayNumber: "+91 88979 01413",
    telHref: "tel:+918897901413",
    whatsappHref: "https://wa.me/918897901413",
    note: "Direct messaging via official WhatsApp Business link",
  },
  {
    id: "cofounder-phone",
    title: "Co-Founder — Billing & Operations",
    displayNumber: "+91 70759 20852",
    telHref: "tel:+917075920852",
    whatsappHref: "",
    note: "Billing coordination, invoices, and operational follow-ups",
  },
] as const;

export const SOCIAL_LINKS = [
  {
    id: "instagram",
    name: "Instagram",
    handle: "@codexa.agency.official",
    url: "https://www.instagram.com/codexa.agency.official/",
    ariaLabel: "Visit CodeXa Agency on Instagram",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    handle: "CodeXa Agency",
    url: "https://www.linkedin.com/in/codexa-agency-78666b431/",
    ariaLabel: "Visit CodeXa Agency on LinkedIn",
  },
  {
    id: "discord",
    name: "Discord",
    handle: "Official Community",
    url: "https://discord.gg/fDePCNGMPu",
    ariaLabel: "Join CodeXa Agency Discord community",
  },
  {
    id: "github",
    name: "GitHub",
    handle: "codexa-agency",
    url: "https://github.com/codexa-agency",
    ariaLabel: "Visit CodeXa Agency on GitHub",
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    handle: "+91 88979 01413",
    url: "https://wa.me/918897901413",
    ariaLabel: "Chat with CodeXa Agency on WhatsApp",
  },
] as const;

export interface EnquiryCategoryDef {
  name: string;
  group: "Engineering & AI" | "Security & Operations" | "Business & Portals" | "People & Feedback";
  departmentSlug: string;
  defaultPriority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  isRestricted?: boolean;
  iconKey: string;
}

export const ENQUIRY_CATEGORIES: EnquiryCategoryDef[] = [
  {
    name: "General Enquiry",
    group: "Business & Portals",
    departmentSlug: "general",
    defaultPriority: "MEDIUM",
    iconKey: "message",
  },
  {
    name: "Website Development",
    group: "Engineering & AI",
    departmentSlug: "projects",
    defaultPriority: "MEDIUM",
    iconKey: "globe",
  },
  {
    name: "Mobile App Development",
    group: "Engineering & AI",
    departmentSlug: "projects",
    defaultPriority: "MEDIUM",
    iconKey: "smartphone",
  },
  {
    name: "Desktop Application Development",
    group: "Engineering & AI",
    departmentSlug: "projects",
    defaultPriority: "MEDIUM",
    iconKey: "monitor",
  },
  {
    name: "AI & Machine Learning",
    group: "Engineering & AI",
    departmentSlug: "projects",
    defaultPriority: "MEDIUM",
    iconKey: "brain",
  },
  {
    name: "AI Agents & Automation",
    group: "Engineering & AI",
    departmentSlug: "projects",
    defaultPriority: "MEDIUM",
    iconKey: "bot",
  },
  {
    name: "Custom Software Development",
    group: "Engineering & AI",
    departmentSlug: "projects",
    defaultPriority: "MEDIUM",
    iconKey: "code",
  },
  {
    name: "UI/UX Design",
    group: "Engineering & AI",
    departmentSlug: "projects",
    defaultPriority: "MEDIUM",
    iconKey: "palette",
  },
  {
    name: "Cybersecurity Services",
    group: "Security & Operations",
    departmentSlug: "security",
    defaultPriority: "HIGH",
    iconKey: "shield",
  },
  {
    name: "Cloud & DevOps",
    group: "Engineering & AI",
    departmentSlug: "projects",
    defaultPriority: "MEDIUM",
    iconKey: "cloud",
  },
  {
    name: "Discord Bot Development",
    group: "Engineering & AI",
    departmentSlug: "projects",
    defaultPriority: "LOW",
    iconKey: "terminal",
  },
  {
    name: "Project Quotation",
    group: "Business & Portals",
    departmentSlug: "projects",
    defaultPriority: "HIGH",
    iconKey: "file-text",
  },
  {
    name: "Existing Client Support",
    group: "Security & Operations",
    departmentSlug: "support",
    defaultPriority: "HIGH",
    iconKey: "life-buoy",
  },
  {
    name: "Internship Applications",
    group: "People & Feedback",
    departmentSlug: "internship",
    defaultPriority: "MEDIUM",
    iconKey: "graduation-cap",
  },
  {
    name: "Internship Support",
    group: "People & Feedback",
    departmentSlug: "internship",
    defaultPriority: "MEDIUM",
    iconKey: "book-open",
  },
  {
    name: "Careers & Recruitment",
    group: "People & Feedback",
    departmentSlug: "careers",
    defaultPriority: "MEDIUM",
    iconKey: "briefcase",
  },
  {
    name: "Business Partnerships",
    group: "Business & Portals",
    departmentSlug: "partners",
    defaultPriority: "HIGH",
    iconKey: "handshake",
  },
  {
    name: "Billing & Payments",
    group: "Business & Portals",
    departmentSlug: "billing",
    defaultPriority: "HIGH",
    iconKey: "credit-card",
  },
  {
    name: "Store & Product Enquiries",
    group: "Business & Portals",
    departmentSlug: "store",
    defaultPriority: "MEDIUM",
    iconKey: "shopping-bag",
  },
  {
    name: "CodeXa IDE Support",
    group: "Security & Operations",
    departmentSlug: "developers",
    defaultPriority: "MEDIUM",
    iconKey: "cpu",
  },
  {
    name: "Bug Reports",
    group: "Security & Operations",
    departmentSlug: "support",
    defaultPriority: "MEDIUM",
    iconKey: "bug",
  },
  {
    name: "Security Vulnerability Reports",
    group: "Security & Operations",
    departmentSlug: "security",
    defaultPriority: "CRITICAL",
    isRestricted: true,
    iconKey: "shield-alert",
  },
  {
    name: "Feedback & Complaints",
    group: "People & Feedback",
    departmentSlug: "general",
    defaultPriority: "MEDIUM",
    iconKey: "message-square",
  },
  {
    name: "Other Enquiries",
    group: "Business & Portals",
    departmentSlug: "general",
    defaultPriority: "LOW",
    iconKey: "help-circle",
  },
];

export const DEFAULT_BUDGET_OPTIONS = [
  "Not decided yet",
  "Prefer to discuss",
  "Custom budget",
] as const;

export const PREFERRED_CONTACT_METHODS = [
  "Email",
  "Phone Call",
  "WhatsApp",
] as const;

export const ENQUIRY_STATUSES = [
  "PENDING",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
] as const;

export const ENQUIRY_PRIORITIES = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
] as const;

export type QuickActionItem = {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  type: "form" | "external" | "consultation";
  category?: string;
  subjectPrefix?: string;
  href?: string;
  tag?: string;
};

export const QUICK_CONTACT_ACTIONS: QuickActionItem[] = [
  {
    id: "start-project",
    title: "Start a Project",
    description: "Launch a website, software platform, or AI build with our engineering team.",
    iconKey: "rocket",
    type: "form",
    category: "Website Development",
    tag: "PROJECT",
  },
  {
    id: "request-quote",
    title: "Request a Quote",
    description: "Share your project scope and receive a structured technical quotation.",
    iconKey: "file-text",
    type: "form",
    category: "Project Quotation",
    tag: "QUOTATION",
  },
  {
    id: "chat-whatsapp",
    title: "Chat on WhatsApp",
    description: "Message our official WhatsApp line (+91 88979 01413) directly.",
    iconKey: "message-circle",
    type: "external",
    href: "https://wa.me/918897901413",
    tag: "DIRECT",
  },
  {
    id: "book-consultation",
    title: "Book a Consultation",
    description: "Schedule or request a technical consultation session with our specialists.",
    iconKey: "calendar",
    type: "consultation",
    category: "General Enquiry",
    subjectPrefix: "Consultation Request: ",
    tag: "CONSULT",
  },
  {
    id: "apply-internship",
    title: "Apply for Internship",
    description: "Access the official CodeXa internship application portal.",
    iconKey: "graduation-cap",
    type: "external",
    href: "https://apply.codxa-agency.online",
    tag: "PORTAL",
  },
  {
    id: "client-portal",
    title: "Client Portal",
    description: "Sign in to track deliverables, milestones, and project workspaces.",
    iconKey: "layout-dashboard",
    type: "external",
    href: "https://dash.codxa-agency.online",
    tag: "PORTAL",
  },
  {
    id: "intern-support",
    title: "Intern Support",
    description: "Dedicated assistance portal for active CodeXa interns.",
    iconKey: "book-open",
    type: "external",
    href: "https://intern.codxa-agency.online",
    tag: "PORTAL",
  },
  {
    id: "raise-ticket",
    title: "Raise a Ticket",
    description: "Submit a formal support ticket on our dedicated support desk.",
    iconKey: "ticket",
    type: "external",
    href: "https://support.codxa-agency.online",
    tag: "SUPPORT",
  },
  {
    id: "explore-products",
    title: "Explore Products",
    description: "Browse software products, tools, and solutions in the CodeXa Store.",
    iconKey: "shopping-bag",
    type: "external",
    href: "https://store.codxa-agency.online",
    tag: "STORE",
  },
  {
    id: "become-partner",
    title: "Become a Partner",
    description: "Collaborate on joint technology delivery, referrals, or strategic alliances.",
    iconKey: "handshake",
    type: "external",
    href: "https://partners.codxa-agency.online",
    tag: "PARTNERS",
  },
  {
    id: "join-team",
    title: "Join Our Team",
    description: "Explore engineering, AI, cybersecurity, and design openings at CodeXa.",
    iconKey: "briefcase",
    type: "external",
    href: "https://careers.codxa-agency.online",
    tag: "CAREERS",
  },
  {
    id: "join-community",
    title: "Join Our Community",
    description: "Connect with developers, learners, and builders on our official Discord.",
    iconKey: "users",
    type: "external",
    href: "https://discord.gg/fDePCNGMPu",
    tag: "DISCORD",
  },
  {
    id: "report-security",
    title: "Report Security Issue",
    description: "Submit a confidential vulnerability report through our restricted security intake.",
    iconKey: "shield-alert",
    type: "form",
    category: "Security Vulnerability Reports",
    tag: "RESTRICTED",
  },
];

export const FAQ_ITEMS = [
  {
    question: "How can I start a project with CodeXa Agency?",
    answer:
      "Click 'Start a Project' in Quick Contact Actions or scroll to the Contact Form, select your service category (such as Website Development, AI & Machine Learning, or Custom Software Development), share your project details, and submit. You will receive a unique Reference ID to track your enquiry.",
  },
  {
    question: "How do I request a project quotation?",
    answer:
      "Select 'Request a Quote' from Quick Contact Actions or choose the 'Project Quotation' category in the Contact Form. Include your requirements, preferred contact method, and any relevant specification files.",
  },
  {
    question: "Does CodeXa Agency provide remote services?",
    answer:
      "Yes. While headquartered in Narasaraopet, Palnadu, Andhra Pradesh, India and operating across Andhra Pradesh and Telangana, CodeXa Agency delivers services remotely and online.",
  },
  {
    question: "How can I apply for an internship?",
    answer:
      "You can apply directly through our official Internship Portal at https://apply.codxa-agency.online, or submit an enquiry under the 'Internship Applications' category or email internship@codxa-agency.online.",
  },
  {
    question: "How can existing clients request technical support?",
    answer:
      "Existing clients can raise a ticket at https://support.codxa-agency.online, access the Client Portal at https://dash.codxa-agency.online, email support@codxa-agency.online, or select 'Existing Client Support' in the Contact Form.",
  },
  {
    question: "How do I report a security vulnerability?",
    answer:
      "Use the 'Report Security Issue' action or select 'Security Vulnerability Reports' in the Contact Form, or email security@codxa-agency.online. Security reports are routed through restricted access handling and are never published publicly.",
  },
  {
    question: "How can I become a business partner?",
    answer:
      "Visit our Partners Portal at https://partners.codxa-agency.online or submit an enquiry under the 'Business Partnerships' category with details about your organization and proposed collaboration.",
  },
  {
    question: "How can I track my submitted enquiry?",
    answer:
      "Visit the Track Enquiry page (/track) and enter your unique Reference ID (e.g., CXA-2026-000001) along with the email address used during submission to verify your identity and view live status updates.",
  },
] as const;

export const ALLOWED_UPLOAD_MIME_TYPES = [
  "application/pdf",
  "text/plain",
  "text/markdown",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/zip",
  "application/x-zip-compressed",
] as const;

export const ALLOWED_UPLOAD_EXTENSIONS = [
  ".pdf",
  ".txt",
  ".md",
  ".doc",
  ".docx",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".zip",
] as const;
