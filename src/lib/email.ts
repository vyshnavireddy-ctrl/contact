import nodemailer from "nodemailer";
import { prisma } from "./prisma";
import { escapeHtml } from "./security";
import { SITE_CONFIG } from "./constants";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export function getSenderAddress(): string {
  return (
    process.env.SMTP_FROM?.trim() ||
    "CodeXa Agency <notifications@codxa-agency.online>"
  );
}

function buildBrandedEmailHtml(params: {
  preheader: string;
  badge: string;
  heading: string;
  bodyHtml: string;
  footerNote?: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(params.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#050505;color:#F7F7F7;font-family:Inter,Arial,Helvetica,sans-serif;">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(params.preheader)}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#050505;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#111111;border:1px solid #2A1215;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#63000F,#D90429,#FF1E3C);"></td>
          </tr>
          <tr>
            <td style="padding:28px 32px 18px 32px;border-bottom:1px solid #1E1E1E;">
              <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#FF1E3C;font-family:'JetBrains Mono',monospace;margin-bottom:8px;">
                ${escapeHtml(params.badge)}
              </div>
              <div style="font-size:20px;font-weight:700;letter-spacing:1.2px;color:#F7F7F7;">
                CODEXA AGENCY
              </div>
              <div style="font-size:12px;color:#A5A5A5;margin-top:4px;">
                Artificial Intelligence · Software Development · Cybersecurity
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <h1 style="margin:0 0 16px 0;font-size:18px;font-weight:700;color:#F7F7F7;">
                ${escapeHtml(params.heading)}
              </h1>
              <div style="font-size:14px;line-height:1.65;color:#D4D8DF;">
                ${params.bodyHtml}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background-color:#0A0A0A;border-top:1px solid #1E1E1E;font-size:12px;line-height:1.6;color:#777777;">
              ${params.footerNote ? `<p style="margin:0 0 10px 0;color:#A5A5A5;">${params.footerNote}</p>` : ""}
              <p style="margin:0;">
                Official Website: <a href="${escapeHtml(SITE_CONFIG.officialWebsite)}" style="color:#FF1E3C;text-decoration:none;">${escapeHtml(SITE_CONFIG.officialWebsite)}</a>
              </p>
              <p style="margin:6px 0 0 0;">
                Headquarters: Narasaraopet, Palnadu, Andhra Pradesh, India · Remote / Online
              </p>
              <p style="margin:10px 0 0 0;color:#666666;">
                © 2026 CodeXa Agency. All Rights Reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function dispatchEmail(params: {
  enquiryId?: string;
  direction: "OUTBOUND_CONFIRMATION" | "INTERNAL_NOTIFICATION" | "ADMIN_REPLY";
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<{
  status: "SENT" | "FAILED" | "SKIPPED_UNCONFIGURED";
  messageId?: string;
  error?: string;
}> {
  const senderEmail = getSenderAddress();

  if (!isSmtpConfigured()) {
    await prisma.emailLog.create({
      data: {
        enquiryId: params.enquiryId ?? null,
        direction: params.direction,
        recipientEmail: params.to,
        senderEmail,
        subject: params.subject,
        status: "SKIPPED_UNCONFIGURED",
        errorMessage:
          "SMTP provider not configured (SMTP_HOST/SMTP_USER/SMTP_PASS missing). Delivery was not simulated.",
      },
    });
    return {
      status: "SKIPPED_UNCONFIGURED",
      error: "SMTP provider not configured.",
    };
  }

  try {
    const port = Number(process.env.SMTP_PORT || "587");
    const secure = process.env.SMTP_SECURE === "true" || port === 465;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: senderEmail,
      to: params.to,
      replyTo: params.replyTo || process.env.SMTP_REPLY_TO || "contact@codxa-agency.online",
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    await prisma.emailLog.create({
      data: {
        enquiryId: params.enquiryId ?? null,
        direction: params.direction,
        recipientEmail: params.to,
        senderEmail,
        subject: params.subject,
        status: "SENT",
        providerMessageId: info.messageId,
      },
    });

    return { status: "SENT", messageId: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown SMTP error";
    await prisma.emailLog.create({
      data: {
        enquiryId: params.enquiryId ?? null,
        direction: params.direction,
        recipientEmail: params.to,
        senderEmail,
        subject: params.subject,
        status: "FAILED",
        errorMessage: message.slice(0, 500),
      },
    });
    return { status: "FAILED", error: message };
  }
}

export async function sendCustomerConfirmationEmail(params: {
  enquiryId: string;
  referenceId: string;
  customerName: string;
  customerEmail: string;
  category: string;
  submittedAt: Date;
  expectedResponseNotice?: string;
}) {
  const formattedDate = params.submittedAt.toISOString().replace("T", " ").slice(0, 19) + " UTC";
  const trackUrl = `${process.env.NEXT_PUBLIC_APP_URL || SITE_CONFIG.officialWebsite}/track`;

  const responseBlock = params.expectedResponseNotice?.trim()
    ? `<p style="margin:14px 0 0 0;color:#D4D8DF;"><strong>Expected Response Information:</strong> ${escapeHtml(params.expectedResponseNotice.trim())}</p>`
    : "";

  const bodyHtml = `
    <p style="margin:0 0 14px 0;">Hello <strong style="color:#F7F7F7;">${escapeHtml(params.customerName)}</strong>,</p>
    <p style="margin:0 0 18px 0;">
      Thank you for contacting CodeXa Agency. Your enquiry has been securely recorded in our system and routed to the appropriate team.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0A0A0A;border:1px solid #262626;border-radius:8px;padding:16px;margin-bottom:18px;">
      <tr>
        <td style="padding:6px 0;color:#A5A5A5;font-size:12px;">Reference ID</td>
        <td style="padding:6px 0;color:#FF1E3C;font-weight:700;font-family:'JetBrains Mono',monospace;text-align:right;">${escapeHtml(params.referenceId)}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#A5A5A5;font-size:12px;">Selected Category</td>
        <td style="padding:6px 0;color:#F7F7F7;text-align:right;">${escapeHtml(params.category)}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#A5A5A5;font-size:12px;">Submission Date</td>
        <td style="padding:6px 0;color:#D4D8DF;font-family:'JetBrains Mono',monospace;font-size:12px;text-align:right;">${escapeHtml(formattedDate)}</td>
      </tr>
    </table>
    ${responseBlock}
    <p style="margin:16px 0 0 0;">
      You can check the live status of your enquiry anytime using your Reference ID and email address at
      <a href="${escapeHtml(trackUrl)}" style="color:#FF1E3C;text-decoration:none;">${escapeHtml(trackUrl)}</a>.
    </p>
  `;

  const html = buildBrandedEmailHtml({
    preheader: `Enquiry ${params.referenceId} received by CodeXa Agency.`,
    badge: "CONFIRMATION · ENQUIRY RECEIVED",
    heading: "CodeXa Agency — Enquiry Received",
    bodyHtml,
  });

  const text = [
    `CodeXa Agency — Enquiry Received`,
    ``,
    `Hello ${params.customerName},`,
    `Your enquiry has been recorded.`,
    `Reference ID: ${params.referenceId}`,
    `Category: ${params.category}`,
    `Submission Date: ${formattedDate}`,
    params.expectedResponseNotice ? `Response Info: ${params.expectedResponseNotice}` : "",
    `Track Enquiry: ${trackUrl}`,
    `Official Website: ${SITE_CONFIG.officialWebsite}`,
  ]
    .filter(Boolean)
    .join("\n");

  return dispatchEmail({
    enquiryId: params.enquiryId,
    direction: "OUTBOUND_CONFIRMATION",
    to: params.customerEmail,
    subject: "CodeXa Agency — Enquiry Received",
    html,
    text,
  });
}

export async function sendInternalDepartmentNotification(params: {
  enquiryId: string;
  referenceId: string;
  recipientEmail: string;
  departmentName: string;
  category: string;
  priority: string;
  subjectLine: string;
  customerName: string;
  customerEmail: string;
  isRestricted: boolean;
}) {
  const adminUrl = `${process.env.NEXT_PUBLIC_APP_URL || SITE_CONFIG.officialWebsite}/admin`;
  const bodyHtml = `
    <p style="margin:0 0 14px 0;">
      A new enquiry has been logged and routed to <strong style="color:#F7F7F7;">${escapeHtml(params.departmentName)}</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0A0A0A;border:1px solid #262626;border-radius:8px;padding:16px;margin-bottom:18px;">
      <tr>
        <td style="padding:5px 0;color:#A5A5A5;font-size:12px;">Reference ID</td>
        <td style="padding:5px 0;color:#FF1E3C;font-weight:700;font-family:'JetBrains Mono',monospace;text-align:right;">${escapeHtml(params.referenceId)}</td>
      </tr>
      <tr>
        <td style="padding:5px 0;color:#A5A5A5;font-size:12px;">Category</td>
        <td style="padding:5px 0;color:#F7F7F7;text-align:right;">${escapeHtml(params.category)}</td>
      </tr>
      <tr>
        <td style="padding:5px 0;color:#A5A5A5;font-size:12px;">Priority</td>
        <td style="padding:5px 0;color:#F7F7F7;text-align:right;">${escapeHtml(params.priority)}</td>
      </tr>
      <tr>
        <td style="padding:5px 0;color:#A5A5A5;font-size:12px;">Sender</td>
        <td style="padding:5px 0;color:#D4D8DF;text-align:right;">${escapeHtml(params.customerName)} (${escapeHtml(params.customerEmail)})</td>
      </tr>
      <tr>
        <td style="padding:5px 0;color:#A5A5A5;font-size:12px;">Subject</td>
        <td style="padding:5px 0;color:#D4D8DF;text-align:right;">${params.isRestricted ? "[Restricted Security Intake — View in Admin]" : escapeHtml(params.subjectLine)}</td>
      </tr>
    </table>
    <p style="margin:0;">
      Review and manage this enquiry securely in the <a href="${escapeHtml(adminUrl)}" style="color:#FF1E3C;text-decoration:none;">CodeXa Admin Dashboard</a>.
    </p>
  `;

  const html = buildBrandedEmailHtml({
    preheader: `[${params.priority}] New Enquiry ${params.referenceId}`,
    badge: params.isRestricted ? "RESTRICTED SECURITY ALERT" : "INTERNAL DEPARTMENT ALERT",
    heading: `[${params.referenceId}] New ${params.category}`,
    bodyHtml,
  });

  const text = `New CodeXa Agency Enquiry (${params.referenceId})\nDepartment: ${params.departmentName}\nCategory: ${params.category}\nPriority: ${params.priority}\nReview in Admin Dashboard: ${adminUrl}`;

  return dispatchEmail({
    enquiryId: params.enquiryId,
    direction: "INTERNAL_NOTIFICATION",
    to: params.recipientEmail,
    subject: `[${params.referenceId}] ${params.priority} · ${params.category}`,
    html,
    text,
  });
}

export async function sendAdminReplyEmail(params: {
  enquiryId: string;
  referenceId: string;
  recipientEmail: string;
  customerName: string;
  replySubject: string;
  replyBody: string;
  staffName: string;
}) {
  const bodyHtml = `
    <p style="margin:0 0 14px 0;">Hello <strong style="color:#F7F7F7;">${escapeHtml(params.customerName)}</strong>,</p>
    <div style="white-space:pre-wrap;background-color:#0A0A0A;border:1px solid #262626;border-radius:8px;padding:16px;color:#F7F7F7;margin-bottom:16px;">${escapeHtml(params.replyBody)}</div>
    <p style="margin:0;color:#A5A5A5;font-size:12px;">
      Reference ID: <span style="color:#FF1E3C;font-family:'JetBrains Mono',monospace;">${escapeHtml(params.referenceId)}</span> · Handled by ${escapeHtml(params.staffName)}
    </p>
  `;

  const html = buildBrandedEmailHtml({
    preheader: `Update regarding enquiry ${params.referenceId}`,
    badge: `RESPONSE · ${params.referenceId}`,
    heading: params.replySubject,
    bodyHtml,
  });

  return dispatchEmail({
    enquiryId: params.enquiryId,
    direction: "ADMIN_REPLY",
    to: params.recipientEmail,
    subject: `[${params.referenceId}] ${params.replySubject}`,
    html,
    text: `Hello ${params.customerName},\n\n${params.replyBody}\n\nReference ID: ${params.referenceId}`,
  });
}
