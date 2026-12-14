import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  canAccessRestrictedSecurity,
  getAuthenticatedStaff,
  recordAuditLog,
} from "@/lib/auth";
import { csvSafeCell, getClientIp, sanitizeText } from "@/lib/security";

export async function GET(request: Request) {
  await connection();
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const status = sanitizeText(url.searchParams.get("status"), 30);
  const category = sanitizeText(url.searchParams.get("category"), 100);
  const allowRestricted = canAccessRestrictedSecurity(staff.role);

  const where: Record<string, unknown> = {};
  if (!allowRestricted) where.isRestricted = false;
  if (status && status !== "ALL") where.status = status;
  if (category && category !== "ALL") where.category = category;

  const rows = await prisma.enquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      department: { select: { name: true } },
    },
  });

  const header = [
    "Reference ID",
    "Status",
    "Priority",
    "Category",
    "Department",
    "Routed Email",
    "Full Name",
    "Email",
    "Phone",
    "Company",
    "Country",
    "Budget",
    "Preferred Method",
    "Subject",
    "Restricted",
    "Created At",
  ].map(csvSafeCell);

  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.referenceId,
        r.status,
        r.priority,
        r.category,
        r.department.name,
        r.routedEmail,
        r.fullName,
        r.email,
        r.phone,
        r.company || "",
        r.country,
        r.budget,
        r.preferredMethod,
        r.subject,
        r.isRestricted ? "YES" : "NO",
        r.createdAt.toISOString(),
      ]
        .map(csvSafeCell)
        .join(",")
    );
  }

  await recordAuditLog({
    staffId: staff.id,
    actorEmail: staff.email,
    action: "ENQUIRIES_EXPORTED_CSV",
    resourceType: "Enquiry",
    details: `Exported ${rows.length} rows`,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
  });

  return new NextResponse(lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="codexa-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
