import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedStaff, recordAuditLog } from "@/lib/auth";
import {
  getClientIp,
  isValidEmail,
  sanitizeText,
  verifyOriginForCsrf,
} from "@/lib/security";

export async function GET() {
  await connection();
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const departments = await prisma.department.findMany({
    orderBy: [{ isVerified: "desc" }, { name: "asc" }],
    include: {
      _count: { select: { enquiries: true, staff: true } },
    },
  });

  return NextResponse.json({ departments });
}

export async function PATCH(request: Request) {
  if (!verifyOriginForCsrf(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (staff.role !== "SUPER_ADMIN" && staff.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    id?: string;
    email?: string;
    fallbackEmail?: string;
    isVerified?: boolean;
  } | null;

  if (!body?.id) {
    return NextResponse.json({ error: "Department id required" }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (body.email) {
    const clean = sanitizeText(body.email, 254).toLowerCase();
    if (!isValidEmail(clean)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }
    updates.email = clean;
  }
  if (body.fallbackEmail) {
    const clean = sanitizeText(body.fallbackEmail, 254).toLowerCase();
    if (!isValidEmail(clean)) {
      return NextResponse.json({ error: "Invalid fallback email" }, { status: 400 });
    }
    updates.fallbackEmail = clean;
  }
  if (typeof body.isVerified === "boolean") {
    updates.isVerified = body.isVerified;
  }

  const updated = await prisma.department.update({
    where: { id: body.id },
    data: updates,
  });

  await recordAuditLog({
    staffId: staff.id,
    actorEmail: staff.email,
    action: "DEPARTMENT_UPDATED",
    resourceType: "Department",
    resourceId: updated.slug,
    details: JSON.stringify(updates),
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
  });

  return NextResponse.json({ department: updated });
}
