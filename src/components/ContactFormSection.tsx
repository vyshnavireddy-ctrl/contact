"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileUp,
  Loader2,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import {
  ALLOWED_UPLOAD_EXTENSIONS,
  DEFAULT_BUDGET_OPTIONS,
  ENQUIRY_CATEGORIES,
  PREFERRED_CONTACT_METHODS,
} from "@/lib/constants";
import { COUNTRIES } from "@/lib/countries";
import { ActionOrCategoryIcon } from "./CategoryIcon";

export interface PublicConfigData {
  budgetOptions: string[];
  bookingUrl: string;
  maxUploadSizeMb: number;
  expectedResponseNotice: string;
  turnstileSiteKey: string | null;
  challenge: { question: string; token: string } | null;
}

interface SubmissionResult {
  referenceId: string;
  status: string;
  category: string;
  departmentName: string;
  isRestricted: boolean;
  createdAt: string;
  attachmentCount: number;
  emailDelivery: {
    customerConfirmation: string;
    departmentNotification: string;
  };
}

export function ContactFormSection({
  selectedCategory,
  subject,
  onSubjectChange,
  onCategoryChange,
  config,
  onRefreshConfig,
}: {
  selectedCategory: string;
  subject: string;
  onSubjectChange: (val: string) => void;
  onCategoryChange: (cat: string) => void;
  config: PublicConfigData | null;
  onRefreshConfig: () => Promise<void>;
}) {
  // Personal Information
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [countrySearch, setCountrySearch] = useState("");
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]); // India default
  const [phone, setPhone] = useState("+91 ");
  const [company, setCompany] = useState("");

  // Enquiry Information
  const [categorySearch, setCategorySearch] = useState("");
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [budget, setBudget] = useState<string>(DEFAULT_BUDGET_OPTIONS[0]);
  const [preferredMethod, setPreferredMethod] = useState<string>(
    PREFERRED_CONTACT_METHODS[0]
  );
  const [message, setMessage] = useState("");

  // Attachments
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Bot protection & consent
  const [honeypot, setHoneypot] = useState("");
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  // Submission state
  const idempotencyKeyRef = useRef<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const countryRef = useRef<HTMLDivElement | null>(null);
  const categoryRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const maxUploadMb = config?.maxUploadSizeMb ?? 10;
  const budgetChoices = config?.budgetOptions?.length
    ? config.budgetOptions
    : [...DEFAULT_BUDGET_OPTIONS];

  // Close custom dropdowns on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        countryRef.current &&
        !countryRef.current.contains(e.target as Node)
      ) {
        setCountryDropdownOpen(false);
      }
      if (
        categoryRef.current &&
        !categoryRef.current.contains(e.target as Node)
      ) {
        setCategoryDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Optional Turnstile script loader if site key is configured
  useEffect(() => {
    const siteKey = config?.turnstileSiteKey;
    if (!siteKey) return;
    const existing = document.getElementById("cf-turnstile-script");
    if (!existing) {
      const script = document.createElement("script");
      script.id = "cf-turnstile-script";
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => {
        const w = window as unknown as {
          turnstile?: {
            render: (
              el: string,
              opts: {
                sitekey: string;
                theme: string;
                callback: (token: string) => void;
              }
            ) => void;
          };
        };
        w.turnstile?.render("#turnstile-container", {
          sitekey: siteKey,
          theme: "dark",
          callback: (token: string) => setTurnstileToken(token),
        });
      };
      document.body.appendChild(script);
    }
  }, [config?.turnstileSiteKey]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return ENQUIRY_CATEGORIES;
    return ENQUIRY_CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [categorySearch]);

  const groupedCategories = useMemo(() => {
    const groups = new Map<string, typeof ENQUIRY_CATEGORIES>();
    for (const cat of filteredCategories) {
      const list = groups.get(cat.group) ?? [];
      list.push(cat);
      groups.set(cat.group, list);
    }
    return Array.from(groups.entries());
  }, [filteredCategories]);

  const activeCategoryDef =
    ENQUIRY_CATEGORIES.find((c) => c.name === selectedCategory) ??
    ENQUIRY_CATEGORIES[0];

  const handleSelectCountry = (c: (typeof COUNTRIES)[number]) => {
    setSelectedCountry(c);
    setCountryDropdownOpen(false);
    setCountrySearch("");
    // Update phone prefix if user hasn't typed a custom number yet
    if (/^\+?\d*\s*$/.test(phone)) {
      setPhone(`${c.dialCode} `);
    }
  };

  const addValidatedFiles = (incoming: FileList | File[]) => {
    setErrorMsg(null);
    const list = Array.from(incoming);
    const maxBytes = maxUploadMb * 1024 * 1024;
    const validNext: File[] = [...files];

    for (const file of list) {
      if (validNext.length >= 3) {
        setErrorMsg("Maximum 3 attachments allowed per enquiry.");
        break;
      }
      const ext = `.${file.name.split(".").pop()?.toLowerCase() || ""}`;
      if (
        !ALLOWED_UPLOAD_EXTENSIONS.includes(
          ext as (typeof ALLOWED_UPLOAD_EXTENSIONS)[number]
        )
      ) {
        setErrorMsg(
          `File "${file.name}" has an unsupported format. Allowed: ${ALLOWED_UPLOAD_EXTENSIONS.join(", ")}`
        );
        continue;
      }
      if (file.size <= 0 || file.size > maxBytes) {
        setErrorMsg(
          `File "${file.name}" must be between 1 byte and ${maxUploadMb} MB.`
        );
        continue;
      }
      const alreadyAdded = validNext.some(
        (f) => f.name === file.name && f.size === file.size
      );
      if (!alreadyAdded) validNext.push(file);
    }
    setFiles(validNext);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg("Please enter your full name (minimum 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg("Please provide a valid email address.");
      return;
    }
    if (!/^\+?[0-9\s\-().]{7,20}$/.test(phone.trim())) {
      setErrorMsg(
        "Please provide a valid mobile or WhatsApp number including country code."
      );
      return;
    }
    if (subject.trim().length < 3) {
      setErrorMsg("Please enter a concise subject (minimum 3 characters).");
      return;
    }
    if (message.trim().length < 15) {
      setErrorMsg(
        "Please describe your enquiry in detail (minimum 15 characters)."
      );
      return;
    }
    if (!consentAccepted) {
      setErrorMsg("Please accept the Privacy Policy consent checkbox.");
      return;
    }
    if (config?.turnstileSiteKey && !turnstileToken) {
      setErrorMsg("Please complete the CAPTCHA verification.");
      return;
    }
    if (!config?.turnstileSiteKey && !challengeAnswer.trim()) {
      setErrorMsg("Please answer the human verification question.");
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(5);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;
    }

    const formData = new FormData();
    formData.append("fullName", fullName.trim());
    formData.append("email", email.trim());
    formData.append("phone", phone.trim());
    formData.append("company", company.trim());
    formData.append("country", selectedCountry.name);
    formData.append("category", selectedCategory);
    formData.append("subject", subject.trim());
    formData.append("budget", budget);
    formData.append("preferredMethod", preferredMethod);
    formData.append("message", message.trim());
    formData.append("consentAccepted", String(consentAccepted));
    formData.append("idempotencyKey", idempotencyKeyRef.current);
    formData.append("websiteUrl", honeypot);
    if (config?.turnstileSiteKey) {
      formData.append("turnstileToken", turnstileToken);
    } else if (config?.challenge) {
      formData.append("challengeToken", config.challenge.token);
      formData.append("challengeAnswer", challengeAnswer.trim());
    }

    for (const file of files) {
      formData.append("attachments", file);
    }

    try {
      const response = await new Promise<{ status: number; data: unknown }>(
        (resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("POST", "/api/enquiries");
          xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) {
              const pct = Math.min(92, Math.round((ev.loaded / ev.total) * 90));
              setUploadProgress(pct);
            }
          };
          xhr.onload = () => {
            setUploadProgress(100);
            try {
              resolve({
                status: xhr.status,
                data: JSON.parse(xhr.responseText || "{}"),
              });
            } catch {
              resolve({ status: xhr.status, data: {} });
            }
          };
          xhr.onerror = () => reject(new Error("Network connection failed."));
          xhr.send(formData);
        }
      );

      const payload = response.data as {
        error?: string;
        referenceId?: string;
      } & Partial<SubmissionResult>;

      if (response.status >= 200 && response.status < 300 && payload.referenceId) {
        setResult(payload as SubmissionResult);
        // Reset sensitive inputs & generate fresh idempotency key for future submissions
        setFullName("");
        setEmail("");
        setPhone(`${selectedCountry.dialCode} `);
        setCompany("");
        onSubjectChange("");
        setMessage("");
        setFiles([]);
        setChallengeAnswer("");
        setConsentAccepted(false);
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random()}`;
        await onRefreshConfig();
      } else {
        setErrorMsg(
          payload.error ||
            "Submission could not be completed. Please review your entries and try again."
        );
        await onRefreshConfig();
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Network error occurred while submitting."
      );
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setUploadProgress(0), 600);
    }
  };

  const handleCopyRef = async (refId: string) => {
    try {
      await navigator.clipboard.writeText(refId);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <section
      id="contact-form"
      className="py-16 sm:py-24 bg-[#070707] border-b border-white/10"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <p className="font-mono-tech text-xs tracking-[0.22em] text-[#FF1E3C] uppercase">
            04 // ADVANCED ENQUIRY INTAKE
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F7F7F7] mt-2">
            Submit an Official Enquiry
          </h2>
          <p className="text-sm text-[#A5A5A5] mt-3">
            All enquiries are validated server-side, assigned a unique tracking
            reference ID, and routed directly to the verified CodeXa Agency
            department desk.
          </p>
        </div>

        {/* Success Screen (Only displayed when database confirms persistence) */}
        {result ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl bg-[#111111] border border-[#10B981]/45 p-8 sm:p-10 shadow-2xl"
          >
            <div className="flex flex-col items-center text-center max-w-xl mx-auto">
              <div className="w-14 h-14 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center text-[#10B981] mb-5">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <span className="font-mono-tech text-xs tracking-[0.2em] text-[#10B981] uppercase">
                ENQUIRY CONFIRMED &amp; LOGGED
              </span>
              <h3 className="font-display text-2xl font-bold text-[#F7F7F7] mt-2">
                Thank You. Your Request Is Recorded.
              </h3>
              <p className="text-sm text-[#A5A5A5] mt-2">
                Save your unique Reference ID below to track live updates from
                our team.
              </p>

              <div className="w-full mt-6 rounded-xl bg-[#0A0A0A] border border-white/10 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-left">
                  <p className="font-mono-tech text-[11px] uppercase text-[#777777]">
                    UNIQUE REFERENCE ID
                  </p>
                  <p className="font-mono-tech text-xl sm:text-2xl font-bold text-[#FF1E3C] tracking-wider mt-0.5">
                    {result.referenceId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyRef(result.referenceId)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#191919] hover:bg-[#222222] border border-white/15 text-xs font-mono-tech text-[#F7F7F7] cursor-pointer"
                >
                  {copiedRef ? (
                    <>
                      <Check className="w-4 h-4 text-[#10B981]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy Reference ID
                    </>
                  )}
                </button>
              </div>

              <div className="w-full mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs">
                <div className="rounded-lg bg-[#0A0A0A] border border-white/5 p-3">
                  <p className="font-mono-tech text-[10px] text-[#777777] uppercase">
                    Category
                  </p>
                  <p className="text-[#F7F7F7] font-medium mt-1">
                    {result.category}
                  </p>
                </div>
                <div className="rounded-lg bg-[#0A0A0A] border border-white/5 p-3">
                  <p className="font-mono-tech text-[10px] text-[#777777] uppercase">
                    Assigned Desk
                  </p>
                  <p className="text-[#F7F7F7] font-medium mt-1">
                    {result.departmentName}
                  </p>
                </div>
                <div className="rounded-lg bg-[#0A0A0A] border border-white/5 p-3">
                  <p className="font-mono-tech text-[10px] text-[#777777] uppercase">
                    Email Notification
                  </p>
                  <p className="text-[#D4D8DF] font-mono-tech mt-1">
                    {result.emailDelivery.customerConfirmation === "SENT"
                      ? "Confirmation Sent"
                      : "Logged (SMTP Unconfigured)"}
                  </p>
                </div>
              </div>

              {result.isRestricted && (
                <div className="w-full mt-4 rounded-lg bg-[#63000F]/25 border border-[#FF1E3C]/40 p-4 text-left text-xs text-[#D4D8DF]">
                  <strong className="text-[#FF1E3C]">
                    Responsible Disclosure Notice:
                  </strong>{" "}
                  Your security report has been stored under restricted access
                  controls and will never be published publicly.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
                <Link
                  href={`/track?ref=${encodeURIComponent(result.referenceId)}`}
                  className="px-5 py-2.5 rounded-md bg-[#D90429] hover:bg-[#FF1E3C] text-[#F7F7F7] font-display text-xs font-bold tracking-wider uppercase transition-colors"
                >
                  Track This Enquiry
                </Link>
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="px-5 py-2.5 rounded-md bg-[#191919] hover:bg-[#222222] border border-white/15 text-[#D4D8DF] font-display text-xs font-semibold tracking-wider uppercase cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl bg-[#111111] border border-[#D4D8DF]/15 shadow-2xl overflow-hidden"
          >
            <div className="h-[3px] w-full brand-gradient-line" />

            <div className="p-6 sm:p-10 space-y-10">
              {/* Honeypot field hidden from legitimate users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="websiteUrl">Website URL</label>
                <input
                  id="websiteUrl"
                  name="websiteUrl"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#63000F]/30 border border-[#FF1E3C]/50 p-4 flex items-start gap-3 text-sm text-[#F7F7F7]"
                >
                  <AlertTriangle
                    className="w-5 h-5 text-[#FF1E3C] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex-1">{errorMsg}</div>
                  <button
                    type="button"
                    onClick={() => setErrorMsg(null)}
                    aria-label="Dismiss error"
                    className="text-[#A5A5A5] hover:text-[#F7F7F7] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* SECTION 1: PERSONAL INFORMATION */}
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#FF1E3C] uppercase">
                      STEP 01 // PERSONAL INFORMATION
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#F7F7F7] mt-0.5">
                      Contact Details
                    </h3>
                  </div>
                  <span className="font-mono-tech text-[11px] text-[#777777]">
                    * Required Fields
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                    >
                      Full Name <span className="text-[#FF1E3C]">*</span>
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      maxLength={120}
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:ring-1 focus:ring-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7] placeholder:text-[#777777] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                    >
                      Email Address <span className="text-[#FF1E3C]">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      maxLength={254}
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:ring-1 focus:ring-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7] placeholder:text-[#777777] transition-colors"
                    />
                  </div>

                  {/* Searchable Country Selector */}
                  <div ref={countryRef} className="relative">
                    <label
                      id="country-label"
                      className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                    >
                      Country <span className="text-[#FF1E3C]">*</span>
                    </label>
                    <button
                      type="button"
                      aria-labelledby="country-label"
                      aria-expanded={countryDropdownOpen}
                      onClick={() => setCountryDropdownOpen((v) => !v)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 hover:border-white/30 focus:border-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7] flex items-center justify-between cursor-pointer"
                    >
                      <span>
                        {selectedCountry.name}{" "}
                        <span className="font-mono-tech text-xs text-[#A5A5A5]">
                          ({selectedCountry.dialCode})
                        </span>
                      </span>
                      <ChevronDown className="w-4 h-4 text-[#A5A5A5]" />
                    </button>

                    {countryDropdownOpen && (
                      <div className="absolute z-30 mt-2 w-full rounded-xl bg-[#0A0A0A] border border-[#D4D8DF]/20 shadow-2xl overflow-hidden">
                        <div className="p-2 border-b border-white/10 flex items-center gap-2">
                          <Search className="w-4 h-4 text-[#777777] ml-1" />
                          <input
                            type="text"
                            placeholder="Search country or dial code..."
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            className="w-full bg-transparent text-xs text-[#F7F7F7] placeholder:text-[#777777] focus:outline-none py-1"
                            autoFocus
                          />
                        </div>
                        <ul className="max-h-56 overflow-y-auto py-1">
                          {filteredCountries.map((c) => (
                            <li key={c.code}>
                              <button
                                type="button"
                                onClick={() => handleSelectCountry(c)}
                                className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between hover:bg-[#191919] cursor-pointer ${
                                  selectedCountry.code === c.code
                                    ? "bg-[#D90429]/15 text-[#F7F7F7]"
                                    : "text-[#D4D8DF]"
                                }`}
                              >
                                <span>{c.name}</span>
                                <span className="font-mono-tech text-[#A5A5A5]">
                                  {c.dialCode}
                                </span>
                              </button>
                            </li>
                          ))}
                          {filteredCountries.length === 0 && (
                            <li className="px-3.5 py-3 text-xs text-[#777777]">
                              No countries match your search.
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                    >
                      Mobile / WhatsApp Number{" "}
                      <span className="text-[#FF1E3C]">*</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      maxLength={32}
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:ring-1 focus:ring-[#FF1E3C] focus:outline-none text-sm font-mono-tech text-[#F7F7F7] placeholder:text-[#777777] transition-colors"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor="company"
                      className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                    >
                      Company / Organization Name{" "}
                      <span className="text-[#777777]">(Optional)</span>
                    </label>
                    <input
                      id="company"
                      type="text"
                      maxLength={140}
                      placeholder="Organization, startup, or institution name"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:ring-1 focus:ring-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7] placeholder:text-[#777777] transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: ENQUIRY INFORMATION */}
              <div className="space-y-5">
                <div className="border-b border-white/10 pb-3">
                  <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#FF1E3C] uppercase">
                    STEP 02 // ENQUIRY SPECIFICATION
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#F7F7F7] mt-0.5">
                    Category, Scope &amp; Details
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Searchable, organized 24-category selector */}
                  <div ref={categoryRef} className="relative md:col-span-2">
                    <label
                      id="category-label"
                      className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                    >
                      Enquiry Category (24 Specialized Channels){" "}
                      <span className="text-[#FF1E3C]">*</span>
                    </label>
                    <button
                      type="button"
                      aria-labelledby="category-label"
                      aria-expanded={categoryDropdownOpen}
                      onClick={() => setCategoryDropdownOpen((v) => !v)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 hover:border-white/30 focus:border-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7] flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-[#FF1E3C]">
                          <ActionOrCategoryIcon
                            iconKey={activeCategoryDef.iconKey}
                            className="w-4 h-4"
                          />
                        </span>
                        <span className="font-medium">
                          {activeCategoryDef.name}
                        </span>
                        <span className="hidden sm:inline font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#191919] text-[#A5A5A5]">
                          {activeCategoryDef.group}
                        </span>
                      </span>
                      <ChevronDown className="w-4 h-4 text-[#A5A5A5]" />
                    </button>

                    {categoryDropdownOpen && (
                      <div className="absolute z-30 mt-2 w-full rounded-xl bg-[#0A0A0A] border border-[#D4D8DF]/20 shadow-2xl overflow-hidden">
                        <div className="p-2.5 border-b border-white/10 flex items-center gap-2">
                          <Search className="w-4 h-4 text-[#777777] ml-1" />
                          <input
                            type="text"
                            placeholder="Search all 24 enquiry categories..."
                            value={categorySearch}
                            onChange={(e) => setCategorySearch(e.target.value)}
                            className="w-full bg-transparent text-xs text-[#F7F7F7] placeholder:text-[#777777] focus:outline-none py-1"
                            autoFocus
                          />
                        </div>
                        <div className="max-h-72 overflow-y-auto p-2 space-y-3">
                          {groupedCategories.map(([groupName, items]) => (
                            <div key={groupName}>
                              <p className="px-2 py-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF1E3C]">
                                {groupName}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1">
                                {items.map((cat) => (
                                  <button
                                    key={cat.name}
                                    type="button"
                                    onClick={() => {
                                      onCategoryChange(cat.name);
                                      setCategoryDropdownOpen(false);
                                      setCategorySearch("");
                                    }}
                                    className={`px-3 py-2 rounded-lg text-left text-xs flex items-center gap-2.5 hover:bg-[#191919] cursor-pointer transition-colors ${
                                      selectedCategory === cat.name
                                        ? "bg-[#D90429]/20 border border-[#FF1E3C]/40 text-[#F7F7F7]"
                                        : "text-[#D4D8DF]"
                                    }`}
                                  >
                                    <ActionOrCategoryIcon
                                      iconKey={cat.iconKey}
                                      className={`w-3.5 h-3.5 shrink-0 ${
                                        cat.isRestricted
                                          ? "text-[#FF1E3C]"
                                          : "text-[#A5A5A5]"
                                      }`}
                                    />
                                    <span className="truncate">{cat.name}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                          {groupedCategories.length === 0 && (
                            <p className="px-3 py-4 text-xs text-[#777777] text-center">
                              No matching enquiry categories.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Responsible Disclosure Banner for Security Vulnerability Reports */}
                  {activeCategoryDef.isRestricted && (
                    <div className="md:col-span-2 rounded-xl bg-[#63000F]/25 border border-[#FF1E3C]/50 p-4 flex items-start gap-3">
                      <ShieldAlert
                        className="w-5 h-5 text-[#FF1E3C] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="text-xs text-[#D4D8DF] leading-relaxed">
                        <p className="font-display font-bold text-[#F7F7F7] uppercase tracking-wider mb-1">
                          Restricted Security Vulnerability Intake
                        </p>
                        <p>
                          Please include clear reproduction steps, affected
                          endpoints/assets, and impact assessment. In
                          accordance with responsible disclosure, report
                          contents are restricted to authorized security
                          personnel and are never published publicly.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <label
                      htmlFor="subject"
                      className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                    >
                      Subject <span className="text-[#FF1E3C]">*</span>
                    </label>
                    <input
                      id="subject"
                      type="text"
                      required
                      maxLength={180}
                      placeholder="Brief summary of your project, support request, or enquiry"
                      value={subject}
                      onChange={(e) => onSubjectChange(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:ring-1 focus:ring-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7] placeholder:text-[#777777] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="budget"
                      className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2"
                    >
                      Estimated Project Budget
                    </label>
                    <select
                      id="budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7]"
                    >
                      {budgetChoices.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#0A0A0A]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2">
                      Preferred Contact Method{" "}
                      <span className="text-[#FF1E3C]">*</span>
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {PREFERRED_CONTACT_METHODS.map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPreferredMethod(method)}
                          className={`py-3 px-2 rounded-lg border text-xs font-mono-tech transition-all cursor-pointer ${
                            preferredMethod === method
                              ? "bg-[#D90429]/20 border-[#FF1E3C] text-[#F7F7F7]"
                              : "bg-[#0A0A0A] border-white/15 text-[#A5A5A5] hover:border-white/30"
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="message"
                        className="block text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF]"
                      >
                        Detailed Message{" "}
                        <span className="text-[#FF1E3C]">*</span>
                      </label>
                      <span className="font-mono-tech text-[11px] text-[#777777]">
                        {message.length} / 4000
                      </span>
                    </div>
                    <textarea
                      id="message"
                      rows={6}
                      required
                      maxLength={4000}
                      placeholder="Describe your objectives, technical stack, timeline considerations, or support details..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:ring-1 focus:ring-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7] placeholder:text-[#777777] resize-y transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: ATTACHMENTS */}
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#FF1E3C] uppercase">
                    STEP 03 // ATTACHMENTS (OPTIONAL)
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#F7F7F7] mt-0.5">
                    Supporting Documents &amp; Specifications
                  </h3>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files?.length) {
                      addValidatedFiles(e.dataTransfer.files);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? "border-[#FF1E3C] bg-[#D90429]/10"
                      : "border-white/15 bg-[#0A0A0A] hover:border-[#D90429]/55"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept={ALLOWED_UPLOAD_EXTENSIONS.join(",")}
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        addValidatedFiles(e.target.files);
                        e.target.value = "";
                      }
                    }}
                  />
                  <FileUp
                    className="w-8 h-8 text-[#D90429] mx-auto mb-2"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium text-[#F7F7F7]">
                    Drag &amp; drop files here, or{" "}
                    <span className="text-[#FF1E3C] underline">
                      browse from device
                    </span>
                  </p>
                  <p className="font-mono-tech text-[11px] text-[#777777] mt-1.5">
                    Up to 3 files · Max {maxUploadMb} MB each · Allowed:{" "}
                    {ALLOWED_UPLOAD_EXTENSIONS.join(" ")} · Stored privately
                    outside public access
                  </p>
                </div>

                {files.length > 0 && (
                  <ul className="space-y-2">
                    {files.map((f, i) => (
                      <li
                        key={`${f.name}-${i}`}
                        className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/10 text-xs"
                      >
                        <div className="truncate pr-3">
                          <span className="text-[#F7F7F7] font-medium">
                            {f.name}
                          </span>
                          <span className="ml-2 font-mono-tech text-[#777777]">
                            ({(f.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setFiles((prev) =>
                              prev.filter((_, idx) => idx !== i)
                            )
                          }
                          aria-label={`Remove ${f.name}`}
                          className="text-[#A5A5A5] hover:text-[#FF1E3C] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* SECTION 4: BOT PROTECTION & CONSENT */}
              <div className="space-y-5 pt-2 border-t border-white/10">
                {config?.turnstileSiteKey ? (
                  <div>
                    <p className="text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF] mb-2">
                      Security Verification <span className="text-[#FF1E3C]">*</span>
                    </p>
                    <div id="turnstile-container" />
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#0A0A0A] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono-tech uppercase tracking-wider text-[#D4D8DF]">
                        Human Verification{" "}
                        <span className="text-[#FF1E3C]">*</span>
                      </p>
                      <p className="text-xs text-[#A5A5A5] mt-1">
                        Solve this verification check:{" "}
                        <span className="font-mono-tech text-sm font-bold text-[#F7F7F7]">
                          {config?.challenge?.question || "Loading..."} = ?
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        aria-label="Human verification answer"
                        placeholder="Answer"
                        value={challengeAnswer}
                        onChange={(e) => setChallengeAnswer(e.target.value)}
                        className="w-28 px-3 py-2 rounded-lg bg-[#111111] border border-white/20 focus:border-[#FF1E3C] focus:outline-none text-sm font-mono-tech text-[#F7F7F7]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setChallengeAnswer("");
                          onRefreshConfig();
                        }}
                        aria-label="Refresh verification challenge"
                        className="p-2 rounded-lg bg-[#191919] hover:bg-[#222222] border border-white/10 text-[#D4D8DF] cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#D90429] rounded cursor-pointer"
                  />
                  <span className="text-xs text-[#A5A5A5] leading-relaxed">
                    I agree to the processing of my submitted information in
                    accordance with the CodeXa Agency{" "}
                    <Link
                      href="/privacy-policy"
                      className="text-[#FF1E3C] hover:underline"
                    >
                      Privacy Policy
                    </Link>{" "}
                    and understand that my enquiry will be logged with a
                    tracking reference ID.{" "}
                    <span className="text-[#FF1E3C]">*</span>
                  </span>
                </label>

                {isSubmitting && uploadProgress > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono-tech text-[#D4D8DF]">
                      <span>Encrypting &amp; Submitting Enquiry...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#191919] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#63000F] via-[#D90429] to-[#FF1E3C] transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-lg bg-[#D90429] hover:bg-[#FF1E3C] disabled:opacity-60 disabled:cursor-not-allowed text-[#F7F7F7] font-display text-sm font-bold tracking-[0.16em] uppercase transition-all crimson-glow cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      PROCESSING SUBMISSION...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      SUBMIT ENQUIRY
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
