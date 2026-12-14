import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  canAccessRestrictedSecurity,
  getAuthenticatedStaff,
  recordAuditLog,
} from "@/lib/auth";
import { sendAdminReplyEmail } from "@/lib/email";
import {
  getClientIp,
  sanitizeText,
  verifyOriginForCsrf,
} from "@/lib/security";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyOriginForCsrf(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const enquiry = await prisma.enquiry.findUnique({ where: { id } });

  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }

  if (enquiry.isRestricted && !canAccessRestrictedSecurity(staff.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    subject?: string;
    message?: string;
  } | null;

  const replySubject =
    sanitizeText(body?.subject, 180) || `Re: ${enquiry.subject}`;
  const replyBody = sanitizeText(body?.message, 4000);

  if (replyBody.length < 5) {
    return NextResponse.json(
      { error: "Reply message must be at least 5 characters." },
      { status: 400 }
    );
  }

  const emailRes = await sendAdminReplyEmail({
    enquiryId: enquiry.id,
    referenceId: enquiry.referenceId,
    recipientEmail: enquiry.email,
    customerName: enquiry.fullName,
    replySubject,
    replyBody,
    staffName: staff.name,
  });

  await prisma.$transaction(async (tx) => {
    if (!enquiry.firstRespondedAt) {
      await tx.enquiry.update({
        where: { id: enquiry.id },
        data: { firstRespondedAt: new Date() },
      });
    }
    await tx.enquiryHistory.create({
      data: {
        enquiryId: enquiry.id,
        actorId: staff.id,
        actorName: staff.name,
        action: "EMAIL_REPLY",
        note: `Reply logged (${emailRes.status}): ${replySubject}`,
        isInternal: true,
      },
    });
  });

  await recordAuditLog({
    staffId: staff.id,
    actorEmail: staff.email,
    action: "ENQUIRY_EMAIL_REPLY",
    resourceType: "Enquiry",
    resourceId: enquiry.referenceId,
    details: `Email status: ${emailRes.status}`,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
  });

  return NextResponse.json({
    success: emailRes.status === "SENT",
    deliveryStatus: emailRes.status,
    error: emailRes.error,
  });
}
