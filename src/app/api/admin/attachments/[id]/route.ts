import fs from "fs/promises";
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  canAccessRestrictedSecurity,
  getAuthenticatedStaff,
  recordAuditLog,
} from "@/lib/auth";
import { getClientIp } from "@/lib/security";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const attachment = await prisma.attachment.findUnique({
    where: { id },
    include: {
      enquiry: {
        select: { referenceId: true, isRestricted: true },
      },
    },
  });

  if (!attachment) {
    return NextResponse.json(
      { error: "Attachment not found" },
      { status: 404 }
    );
  }

  if (
    attachment.enquiry.isRestricted &&
    !canAccessRestrictedSecurity(staff.role)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const fileBuffer = await fs.readFile(attachment.storagePath);
    await recordAuditLog({
      staffId: staff.id,
      actorEmail: staff.email,
      action: "ATTACHMENT_DOWNLOADED",
      resourceType: "Attachment",
      resourceId: attachment.id,
      details: `${attachment.originalName} (${attachment.enquiry.referenceId})`,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": attachment.mimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${attachment.originalName.replace(/"/g, "")}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Stored file could not be read from private storage." },
      { status: 404 }
    );
  }
}
