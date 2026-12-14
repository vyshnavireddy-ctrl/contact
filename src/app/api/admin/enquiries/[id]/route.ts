import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  canAccessRestrictedSecurity,
  getAuthenticatedStaff,
  recordAuditLog,
} from "@/lib/auth";
import { ENQUIRY_PRIORITIES, ENQUIRY_STATUSES } from "@/lib/constants";
import {
  getClientIp,
  sanitizeText,
  verifyOriginForCsrf,
} from "@/lib/security";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const enquiry = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      department: true,
      attachments: {
        select: {
          id: true,
          originalName: true,
          mimeType: true,
          sizeBytes: true,
          sha256: true,
          createdAt: true,
        },
      },
      assignments: {
        orderBy: { assignedAt: "desc" },
        include: {
          staff: { select: { id: true, name: true, email: true, role: true } },
          assignedBy: { select: { id: true, name: true, email: true } },
        },
      },
      history: {
        orderBy: { createdAt: "desc" },
        include: {
          actor: { select: { id: true, name: true, email: true } },
        },
      },
      emailLogs: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }

  if (enquiry.isRestricted && !canAccessRestrictedSecurity(staff.role)) {
    return NextResponse.json(
      { error: "Forbidden: Security Officer or Super Admin role required." },
      { status: 403 }
    );
  }

  return NextResponse.json({ enquiry });
}

export async function PATCH(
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
  const existing = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      assignments: { where: { isActive: true } },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }

  if (existing.isRestricted && !canAccessRestrictedSecurity(staff.role)) {
    return NextResponse.json(
      { error: "Forbidden: Security Officer or Super Admin role required." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    status?: string;
    priority?: string;
    assignedStaffId?: string | null;
    internalNote?: string;
    publicUpdateNote?: string;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const ip = getClientIp(request);
  const userAgent = request.headers.get("user-agent");

  const updates: Record<string, unknown> = {};
  const historyRows: Array<{
    enquiryId: string;
    actorId: string;
    actorName: string;
    action: string;
    fieldChanged?: string;
    oldValue?: string;
    newValue?: string;
    note?: string;
    isInternal: boolean;
  }> = [];

  if (
    body.status &&
    ENQUIRY_STATUSES.includes(body.status as (typeof ENQUIRY_STATUSES)[number]) &&
    body.status !== existing.status
  ) {
    updates.status = body.status;
    if (!existing.firstRespondedAt && body.status !== "PENDING") {
      updates.firstRespondedAt = new Date();
    }
    if (body.status === "RESOLVED" || body.status === "CLOSED") {
      updates.resolvedAt = new Date();
    }
    historyRows.push({
      enquiryId: existing.id,
      actorId: staff.id,
      actorName: staff.name,
      action: "STATUS_UPDATED",
      fieldChanged: "status",
      oldValue: existing.status,
      newValue: body.status,
      note: `Status updated from ${existing.status} to ${body.status}.`,
      isInternal: false,
    });
  }

  if (
    body.priority &&
    ENQUIRY_PRIORITIES.includes(
      body.priority as (typeof ENQUIRY_PRIORITIES)[number]
    ) &&
    body.priority !== existing.priority
  ) {
    updates.priority = body.priority;
    historyRows.push({
      enquiryId: existing.id,
      actorId: staff.id,
      actorName: staff.name,
      action: "PRIORITY_UPDATED",
      fieldChanged: "priority",
      oldValue: existing.priority,
      newValue: body.priority,
      note: `Priority changed from ${existing.priority} to ${body.priority}.`,
      isInternal: true,
    });
  }

  const internalNote = sanitizeText(body.internalNote, 2000);
  if (internalNote) {
    historyRows.push({
      enquiryId: existing.id,
      actorId: staff.id,
      actorName: staff.name,
      action: "INTERNAL_NOTE",
      note: internalNote,
      isInternal: true,
    });
  }

  const publicUpdateNote = sanitizeText(body.publicUpdateNote, 1000);
  if (publicUpdateNote) {
    if (!existing.firstRespondedAt) {
      updates.firstRespondedAt = new Date();
    }
    historyRows.push({
      enquiryId: existing.id,
      actorId: staff.id,
      actorName: staff.name,
      action: "PUBLIC_UPDATE",
      note: publicUpdateNote,
      isInternal: false,
    });
  }

  await prisma.$transaction(async (tx) => {
    if (Object.keys(updates).length > 0) {
      await tx.enquiry.update({
        where: { id: existing.id },
        data: updates,
      });
    }

    if (body.assignedStaffId !== undefined) {
      await tx.assignment.updateMany({
        where: { enquiryId: existing.id, isActive: true },
        data: { isActive: false },
      });

      if (body.assignedStaffId) {
        const assignee = await tx.staff.findUnique({
          where: { id: body.assignedStaffId },
        });
        if (!assignee || !assignee.isActive) {
          throw new Error("Invalid or inactive staff member selected.");
        }
        await tx.assignment.create({
          data: {
            enquiryId: existing.id,
            staffId: assignee.id,
            assignedById: staff.id,
            isActive: true,
          },
        });
        historyRows.push({
          enquiryId: existing.id,
          actorId: staff.id,
          actorName: staff.name,
          action: "STAFF_ASSIGNED",
          fieldChanged: "assignedStaff",
          newValue: assignee.name,
          note: `Assigned to ${assignee.name} (${assignee.email}).`,
          isInternal: true,
        });
      } else {
        historyRows.push({
          enquiryId: existing.id,
          actorId: staff.id,
          actorName: staff.name,
          action: "STAFF_UNASSIGNED",
          fieldChanged: "assignedStaff",
          note: "Staff assignment cleared.",
          isInternal: true,
        });
      }
    }

    if (historyRows.length > 0) {
      await tx.enquiryHistory.createMany({ data: historyRows });
    }
  });

  await recordAuditLog({
    staffId: staff.id,
    actorEmail: staff.email,
    action: "ENQUIRY_UPDATED",
    resourceType: "Enquiry",
    resourceId: existing.referenceId,
    details: JSON.stringify({
      status: updates.status,
      priority: updates.priority,
      assignedStaffId: body.assignedStaffId,
      addedInternalNote: Boolean(internalNote),
      addedPublicUpdate: Boolean(publicUpdateNote),
    }),
    ipAddress: ip,
    userAgent,
  });

  return NextResponse.json({ success: true });
}
