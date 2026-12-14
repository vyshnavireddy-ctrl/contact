import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthenticatedStaff,
  hashPassword,
  recordAuditLog,
} from "@/lib/auth";
import {
  getClientIp,
  isValidEmail,
  sanitizeText,
  verifyOriginForCsrf,
} from "@/lib/security";

const VALID_ROLES = ["SUPER_ADMIN", "ADMIN", "STAFF", "SECURITY_OFFICER"];

export async function GET() {
  await connection();
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const members = await prisma.staff.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      departmentId: true,
      lastLoginAt: true,
      createdAt: true,
      department: { select: { id: true, name: true } },
      _count: {
        select: {
          assignments: { where: { isActive: true } },
        },
      },
    },
  });

  return NextResponse.json({ staff: members });
}

export async function POST(request: Request) {
  if (!verifyOriginForCsrf(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const actor = await getAuthenticatedStaff();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (actor.role !== "SUPER_ADMIN" && actor.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    name?: string;
    email?: string;
    password?: string;
    role?: string;
    departmentId?: string | null;
  } | null;

  const name = sanitizeText(body?.name, 100);
  const email = sanitizeText(body?.email, 254).toLowerCase();
  const password = typeof body?.password === "string" ? body.password : "";
  const role = sanitizeText(body?.role, 30) || "STAFF";

  if (name.length < 2 || !isValidEmail(email) || password.length < 8) {
    return NextResponse.json(
      {
        error:
          "Name (min 2 chars), valid email, and password (min 8 chars) are required.",
      },
      { status: 400 }
    );
  }
  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }
  if (
    (role === "SUPER_ADMIN" || role === "SECURITY_OFFICER") &&
    actor.role !== "SUPER_ADMIN"
  ) {
    return NextResponse.json(
      { error: "Only SUPER_ADMIN can assign privileged security/super roles." },
      { status: 403 }
    );
  }

  const exists = await prisma.staff.findUnique({ where: { email } });
  if (exists) {
    return NextResponse.json(
      { error: "A staff member with this email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);
  const created = await prisma.staff.create({
    data: {
      name,
      email,
      passwordHash,
      role,
      departmentId: body?.departmentId || null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  await recordAuditLog({
    staffId: actor.id,
    actorEmail: actor.email,
    action: "STAFF_CREATED",
    resourceType: "Staff",
    resourceId: created.id,
    details: `${created.email} (${created.role})`,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
  });

  return NextResponse.json({ member: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!verifyOriginForCsrf(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const actor = await getAuthenticatedStaff();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (actor.role !== "SUPER_ADMIN" && actor.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    id?: string;
    isActive?: boolean;
    role?: string;
    departmentId?: string | null;
  } | null;

  if (!body?.id) {
    return NextResponse.json({ error: "Staff id required" }, { status: 400 });
  }
  if (body.id === actor.id && body.isActive === false) {
    return NextResponse.json(
      { error: "You cannot deactivate your own account." },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.isActive === "boolean") updates.isActive = body.isActive;
  if (body.role) {
    if (!VALID_ROLES.includes(body.role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    if (
      (body.role === "SUPER_ADMIN" || body.role === "SECURITY_OFFICER") &&
      actor.role !== "SUPER_ADMIN"
    ) {
      return NextResponse.json({ error: "Forbidden role change" }, { status: 403 });
    }
    updates.role = body.role;
  }
  if (body.departmentId !== undefined) {
    updates.departmentId = body.departmentId;
  }

  const updated = await prisma.staff.update({
    where: { id: body.id },
    data: updates,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  await recordAuditLog({
    staffId: actor.id,
    actorEmail: actor.email,
    action: "STAFF_UPDATED",
    resourceType: "Staff",
    resourceId: updated.id,
    details: JSON.stringify(updates),
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
  });

  return NextResponse.json({ member: updated });
}
