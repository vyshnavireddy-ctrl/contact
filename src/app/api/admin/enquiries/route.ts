import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  canAccessRestrictedSecurity,
  getAuthenticatedStaff,
} from "@/lib/auth";
import { sanitizeText } from "@/lib/security";

export async function GET(request: Request) {
  await connection();
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const q = sanitizeText(url.searchParams.get("q"), 120);
  const status = sanitizeText(url.searchParams.get("status"), 30);
  const priority = sanitizeText(url.searchParams.get("priority"), 30);
  const category = sanitizeText(url.searchParams.get("category"), 100);
  const dateFrom = sanitizeText(url.searchParams.get("dateFrom"), 30);
  const dateTo = sanitizeText(url.searchParams.get("dateTo"), 30);
  const newOnly = url.searchParams.get("newOnly") === "true";
  const assignedToMe = url.searchParams.get("assignedToMe") === "true";
  const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || "25")));

  const allowRestricted = canAccessRestrictedSecurity(staff.role);

  const where: Record<string, unknown> = {};
  if (!allowRestricted) {
    where.isRestricted = false;
  }
  if (status && status !== "ALL") {
    where.status = status;
  }
  if (priority && priority !== "ALL") {
    where.priority = priority;
  }
  if (category && category !== "ALL") {
    where.category = category;
  }
  if (newOnly) {
    where.createdAt = {
      gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
    };
  }
  if (dateFrom || dateTo) {
    const createdAtFilter: Record<string, Date> =
      (where.createdAt as Record<string, Date>) || {};
    if (dateFrom) {
      const fromDate = new Date(dateFrom);
      if (!Number.isNaN(fromDate.getTime())) {
        createdAtFilter.gte = fromDate;
      }
    }
    if (dateTo) {
      const toDate = new Date(dateTo);
      if (!Number.isNaN(toDate.getTime())) {
        toDate.setHours(23, 59, 59, 999);
        createdAtFilter.lte = toDate;
      }
    }
    where.createdAt = createdAtFilter;
  }
  if (assignedToMe) {
    where.assignments = {
      some: {
        staffId: staff.id,
        isActive: true,
      },
    };
  }
  if (q) {
    where.OR = [
      { referenceId: { contains: q } },
      { fullName: { contains: q } },
      { email: { contains: q } },
      { subject: { contains: q } },
      { company: { contains: q } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.enquiry.count({ where }),
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        department: {
          select: { id: true, name: true, email: true, isVerified: true },
        },
        assignments: {
          where: { isActive: true },
          include: {
            staff: {
              select: { id: true, name: true, email: true, role: true },
            },
          },
        },
        _count: {
          select: { attachments: true, history: true, emailLogs: true },
        },
      },
    }),
  ]);

  return NextResponse.json({
    total,
    page,
    limit,
    items,
  });
}
