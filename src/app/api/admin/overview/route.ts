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
  const visibilityWhere = allowRestricted ? {} : { isRestricted: false };

  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [
    totalEnquiries,
    newEnquiries,
    pendingEnquiries,
    inProgressEnquiries,
    resolvedEnquiries,
    closedEnquiries,
    criticalEnquiries,
    respondedList,
    byCategoryRaw,
    byPriorityRaw,
    recentEnquiries,
  ] = await Promise.all([
    prisma.enquiry.count({ where: visibilityWhere }),
    prisma.enquiry.count({
      where: {
        ...visibilityWhere,
        createdAt: { gte: last24h },
      },
    }),
    prisma.enquiry.count({
      where: { ...visibilityWhere, status: "PENDING" },
    }),
    prisma.enquiry.count({
      where: { ...visibilityWhere, status: "IN_PROGRESS" },
    }),
    prisma.enquiry.count({
      where: { ...visibilityWhere, status: "RESOLVED" },
    }),
    prisma.enquiry.count({
      where: { ...visibilityWhere, status: "CLOSED" },
    }),
    prisma.enquiry.count({
      where: { ...visibilityWhere, priority: "CRITICAL" },
    }),
    prisma.enquiry.findMany({
      where: {
        ...visibilityWhere,
        firstRespondedAt: { not: null },
      },
      select: {
        createdAt: true,
        firstRespondedAt: true,
      },
    }),
    prisma.enquiry.groupBy({
      by: ["category"],
      where: visibilityWhere,
      _count: { category: true },
      orderBy: { _count: { category: "desc" } },
      take: 8,
    }),
    prisma.enquiry.groupBy({
      by: ["priority"],
      where: visibilityWhere,
      _count: { priority: true },
    }),
    prisma.enquiry.findMany({
      where: visibilityWhere,
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        referenceId: true,
        fullName: true,
        category: true,
        subject: true,
        status: true,
        priority: true,
        isRestricted: true,
        createdAt: true,
        department: { select: { name: true } },
      },
    }),
  ]);

  let averageResponseMinutes: number | null = null;
  if (respondedList.length > 0) {
    const totalMs = respondedList.reduce((acc, item) => {
      if (!item.firstRespondedAt) return acc;
      return acc + (item.firstRespondedAt.getTime() - item.createdAt.getTime());
    }, 0);
    averageResponseMinutes = Math.round(totalMs / respondedList.length / 60000);
  }

  return NextResponse.json({
    kpis: {
      totalEnquiries,
      newEnquiries,
      pendingEnquiries,
      inProgressEnquiries,
      resolvedEnquiries,
      closedEnquiries,
      criticalEnquiries,
      averageResponseMinutes,
    },
    breakdown: {
      byCategory: byCategoryRaw.map((c) => ({
        category: c.category,
        count: c._count.category,
      })),
      byPriority: byPriorityRaw.map((p) => ({
        priority: p.priority,
        count: p._count.priority,
      })),
    },
    recentEnquiries,
    canAccessRestrictedSecurity: allowRestricted,
  });
}
