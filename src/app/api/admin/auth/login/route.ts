import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import {
  createAdminSession,
  recordAuditLog,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  getClientIp,
  isValidEmail,
  sanitizeText,
  verifyOriginForCsrf,
} from "@/lib/security";

export async function POST(request: Request) {
  try {
    if (!verifyOriginForCsrf(request)) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    const ip = getClientIp(request);
    const rate = checkRateLimit({
      key: `admin:login:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many sign-in attempts. Retry in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    await ensureDatabaseSeeded();

    const body = (await request.json().catch(() => null)) as {
      email?: string;
      password?: string;
    } | null;

    const email = sanitizeText(body?.email, 254).toLowerCase();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!isValidEmail(email) || password.length < 6) {
      return NextResponse.json(
        { error: "Valid email and password are required." },
        { status: 400 }
      );
    }

    const staff = await prisma.staff.findUnique({
      where: { email },
      include: { department: true },
    });

    const userAgent = request.headers.get("user-agent") || undefined;

    if (!staff || !staff.isActive) {
      await recordAuditLog({
        actorEmail: email,
        action: "ADMIN_LOGIN_FAILED",
        resourceType: "Staff",
        details: "Unknown or inactive account login attempt",
        ipAddress: ip,
        userAgent,
      });
      return NextResponse.json(
        { error: "Invalid credentials or inactive account." },
        { status: 401 }
      );
    }

    const passwordOk = await verifyPassword(password, staff.passwordHash);
    if (!passwordOk) {
      await recordAuditLog({
        staffId: staff.id,
        actorEmail: staff.email,
        action: "ADMIN_LOGIN_FAILED",
        resourceType: "Staff",
        resourceId: staff.id,
        details: "Incorrect password",
        ipAddress: ip,
        userAgent,
      });
      return NextResponse.json(
        { error: "Invalid credentials or inactive account." },
        { status: 401 }
      );
    }

    await createAdminSession(staff.id, ip, userAgent);
    await prisma.staff.update({
      where: { id: staff.id },
      data: { lastLoginAt: new Date() },
    });

    await recordAuditLog({
      staffId: staff.id,
      actorEmail: staff.email,
      action: "ADMIN_LOGIN_SUCCESS",
      resourceType: "Staff",
      resourceId: staff.id,
      details: `Signed in with role ${staff.role}`,
      ipAddress: ip,
      userAgent,
    });

    return NextResponse.json({
      user: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        departmentName: staff.department?.name ?? null,
      },
    });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Authentication service error." },
      { status: 500 }
    );
  }
}
