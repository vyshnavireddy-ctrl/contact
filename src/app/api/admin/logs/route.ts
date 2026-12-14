import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  canAccessRestrictedSecurity,
  getAuthenticatedStaff,
} from "@/lib/auth";

export async function GET() {
  await connection();
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allowRestricted = canAccessRestrictedSecurity(staff.role);

  const [emailLogs, auditLogs, attachments] = await Promise.all([
    prisma.emailLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        enquiry: { select: { referenceId: true, isRestricted: true } },
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        staff: { select: { name: true, email: true } },
      },
    }),
    prisma.attachment.findMany({
      where: allowRestricted
        ? {}
        : { enquiry: { isRestricted: false } },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        enquiry: {
          select: { id: true, referenceId: true, category: true, isRestricted: true },
        },
      },
    }),
  ]);

  return NextResponse.json({
    emailLogs: allowRestricted
      ? emailLogs
      : emailLogs.filter((e) => !e.enquiry?.isRestricted),
    auditLogs,
    attachments,
  });
}
