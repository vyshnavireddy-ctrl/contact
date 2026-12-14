import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import {
  ENQUIRY_CATEGORIES,
  PREFERRED_CONTACT_METHODS,
} from "@/lib/constants";
import {
  getClientIp,
  hashIp,
  isValidEmail,
  isValidPhone,
  sanitizeText,
  validateAndStorePrivateFile,
  verifyBotProtection,
  verifyOriginForCsrf,
} from "@/lib/security";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  sendCustomerConfirmationEmail,
  sendInternalDepartmentNotification,
} from "@/lib/email";

export async function POST(request: Request) {
  try {
    if (!verifyOriginForCsrf(request)) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    const clientIp = getClientIp(request);
    const rate = checkRateLimit({
      key: `contact:submit:${clientIp}`,
      limit: 8,
      windowMs: 10 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many enquiry submissions. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    await ensureDatabaseSeeded();

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "Expected multipart/form-data request." },
        { status: 400 }
      );
    }

    const formData = await request.formData();

    // Honeypot check
    const honeypot = sanitizeText(formData.get("websiteUrl"), 200);
    if (honeypot.length > 0) {
      return NextResponse.json(
        { error: "Automated submission rejected." },
        { status: 400 }
      );
    }

    // Bot protection check
    const botCheck = await verifyBotProtection({
      turnstileToken: sanitizeText(formData.get("turnstileToken"), 2000),
      challengeToken: sanitizeText(formData.get("challengeToken"), 1000),
      challengeAnswer: sanitizeText(formData.get("challengeAnswer"), 32),
      remoteIp: clientIp,
    });
    if (!botCheck.ok) {
      return NextResponse.json({ error: botCheck.error }, { status: 400 });
    }

    const fullName = sanitizeText(formData.get("fullName"), 120);
    const email = sanitizeText(formData.get("email"), 254).toLowerCase();
    const phone = sanitizeText(formData.get("phone"), 40);
    const company = sanitizeText(formData.get("company"), 140) || null;
    const country = sanitizeText(formData.get("country"), 100);
    const categoryName = sanitizeText(formData.get("category"), 100);
    const subject = sanitizeText(formData.get("subject"), 180);
    const budget = sanitizeText(formData.get("budget"), 100) || "Not decided yet";
    const preferredMethod = sanitizeText(formData.get("preferredMethod"), 40);
    const message = sanitizeText(formData.get("message"), 4000);
    const consentAccepted = formData.get("consentAccepted") === "true";
    const idempotencyKey =
      sanitizeText(formData.get("idempotencyKey"), 120) ||
      crypto.randomUUID();

    // Field validation
    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (minimum 2 characters)." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid mobile or WhatsApp number with country code." },
        { status: 400 }
      );
    }
    if (country.length < 2) {
      return NextResponse.json(
        { error: "Please select your country." },
        { status: 400 }
      );
    }

    const categoryDef = ENQUIRY_CATEGORIES.find((c) => c.name === categoryName);
    if (!categoryDef) {
      return NextResponse.json(
        { error: "Please select a valid enquiry category." },
        { status: 400 }
      );
    }

    if (subject.length < 3) {
      return NextResponse.json(
        { error: "Please provide a clear subject (minimum 3 characters)." },
        { status: 400 }
      );
    }

    if (
      !PREFERRED_CONTACT_METHODS.includes(
        preferredMethod as (typeof PREFERRED_CONTACT_METHODS)[number]
      )
    ) {
      return NextResponse.json(
        { error: "Please select a valid preferred contact method." },
        { status: 400 }
      );
    }

    if (message.length < 15) {
      return NextResponse.json(
        { error: "Please provide a detailed message (minimum 15 characters)." },
        { status: 400 }
      );
    }

    if (!consentAccepted) {
      return NextResponse.json(
        { error: "You must agree to the Privacy Policy before submitting." },
        { status: 400 }
      );
    }

    // Duplicate submission prevention (idempotencyKey or identical recent enquiry)
    const existingByIdempotency = await prisma.enquiry.findUnique({
      where: { idempotencyKey },
      select: { referenceId: true, status: true, createdAt: true },
    });
    if (existingByIdempotency) {
      return NextResponse.json(
        {
          error: `This enquiry was already submitted (Reference ID: ${existingByIdempotency.referenceId}).`,
          referenceId: existingByIdempotency.referenceId,
        },
        { status: 409 }
      );
    }

    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const recentDuplicate = await prisma.enquiry.findFirst({
      where: {
        email,
        category: categoryDef.name,
        subject,
        createdAt: { gte: twoMinutesAgo },
      },
      select: { referenceId: true },
    });
    if (recentDuplicate) {
      return NextResponse.json(
        {
          error: `Duplicate submission detected. Your previous enquiry (${recentDuplicate.referenceId}) was already received.`,
          referenceId: recentDuplicate.referenceId,
        },
        { status: 409 }
      );
    }

    // Validate & save private attachments
    const maxSizeSetting = await prisma.systemSetting.findUnique({
      where: { key: "max_upload_size_mb" },
    });
    const maxMb = Number(
      JSON.parse(maxSizeSetting?.value || process.env.MAX_UPLOAD_SIZE_MB || "10")
    );
    const maxBytes = (Number.isFinite(maxMb) && maxMb > 0 ? maxMb : 10) * 1024 * 1024;

    const rawFiles = formData
      .getAll("attachments")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (rawFiles.length > 3) {
      return NextResponse.json(
        { error: "You may attach up to 3 files per enquiry." },
        { status: 400 }
      );
    }

    const storedFiles: Array<{
      originalName: string;
      storedName: string;
      mimeType: string;
      sizeBytes: number;
      storagePath: string;
      sha256: string;
    }> = [];

    for (const file of rawFiles) {
      try {
        const stored = await validateAndStorePrivateFile(file, maxBytes);
        storedFiles.push(stored);
      } catch (err) {
        return NextResponse.json(
          {
            error:
              err instanceof Error
                ? err.message
                : "Attachment validation failed.",
          },
          { status: 400 }
        );
      }
    }

    // Resolve department and routing email
    const department =
      (await prisma.department.findUnique({
        where: { slug: categoryDef.departmentSlug },
      })) ??
      (await prisma.department.findUnique({
        where: { slug: "general" },
      }));

    if (!department) {
      return NextResponse.json(
        { error: "Department routing configuration missing." },
        { status: 500 }
      );
    }

    // CRITICAL: Never route emails to unverified proposed email addresses
    const routedEmail = department.isVerified
      ? department.email
      : department.fallbackEmail || "contact@codxa-agency.online";

    const isRestricted = Boolean(categoryDef.isRestricted || department.isRestricted);
    const currentYear = new Date().getFullYear();

    // Atomic transaction: generate sequential CXA-YYYY-XXXXXX + insert enquiry + history + attachments
    const createdEnquiry = await prisma.$transaction(async (tx) => {
      const counter = await tx.referenceCounter.upsert({
        where: { year: currentYear },
        update: { lastSeq: { increment: 1 } },
        create: { year: currentYear, lastSeq: 1 },
      });

      const paddedSeq = String(counter.lastSeq).padStart(6, "0");
      const referenceId = `CXA-${currentYear}-${paddedSeq}`;

      const enquiry = await tx.enquiry.create({
        data: {
          referenceId,
          fullName,
          email,
          phone,
          company,
          country,
          category: categoryDef.name,
          subject,
          budget,
          preferredMethod,
          message,
          status: "PENDING",
          priority: categoryDef.defaultPriority,
          isRestricted,
          departmentId: department.id,
          routedEmail,
          consentAccepted: true,
          idempotencyKey,
          ipHash: hashIp(clientIp),
          attachments: {
            create: storedFiles.map((f) => ({
              originalName: f.originalName,
              storedName: f.storedName,
              mimeType: f.mimeType,
              sizeBytes: f.sizeBytes,
              storagePath: f.storagePath,
              sha256: f.sha256,
            })),
          },
          history: {
            create: {
              actorName: "System Intake",
              action: "ENQUIRY_CREATED",
              fieldChanged: "status",
              oldValue: null,
              newValue: "PENDING",
              note: department.isVerified
                ? `Enquiry received and routed to ${department.name} (${routedEmail}).`
                : `Enquiry received for ${department.name} and routed to verified fallback (${routedEmail}) until department inbox is verified.`,
              isInternal: false,
            },
          },
        },
        include: {
          department: true,
          attachments: true,
        },
      });

      return enquiry;
    });

    // Fetch optional expected response notice
    const noticeSetting = await prisma.systemSetting.findUnique({
      where: { key: "expected_response_notice" },
    });
    let expectedResponseNotice = "";
    try {
      expectedResponseNotice = JSON.parse(noticeSetting?.value || '""');
    } catch {
      expectedResponseNotice = "";
    }

    // Dispatch emails without simulating delivery if SMTP is unconfigured
    const [customerEmailResult, internalEmailResult] = await Promise.all([
      sendCustomerConfirmationEmail({
        enquiryId: createdEnquiry.id,
        referenceId: createdEnquiry.referenceId,
        customerName: createdEnquiry.fullName,
        customerEmail: createdEnquiry.email,
        category: createdEnquiry.category,
        submittedAt: createdEnquiry.createdAt,
        expectedResponseNotice,
      }),
      sendInternalDepartmentNotification({
        enquiryId: createdEnquiry.id,
        referenceId: createdEnquiry.referenceId,
        recipientEmail: routedEmail,
        departmentName: createdEnquiry.department.name,
        category: createdEnquiry.category,
        priority: createdEnquiry.priority,
        subjectLine: createdEnquiry.subject,
        customerName: createdEnquiry.fullName,
        customerEmail: createdEnquiry.email,
        isRestricted: createdEnquiry.isRestricted,
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        referenceId: createdEnquiry.referenceId,
        status: createdEnquiry.status,
        category: createdEnquiry.category,
        departmentName: createdEnquiry.department.name,
        isRestricted: createdEnquiry.isRestricted,
        createdAt: createdEnquiry.createdAt,
        attachmentCount: createdEnquiry.attachments.length,
        emailDelivery: {
          customerConfirmation: customerEmailResult.status,
          departmentNotification: internalEmailResult.status,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Enquiry submission error:", err);
    return NextResponse.json(
      {
        error:
          "Unable to save your enquiry at this moment. Please try again or reach us directly via email/WhatsApp.",
      },
      { status: 500 }
    );
  }
}
