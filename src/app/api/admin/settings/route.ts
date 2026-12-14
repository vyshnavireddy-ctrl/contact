import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedStaff, recordAuditLog } from "@/lib/auth";
import { isSmtpConfigured, getSenderAddress } from "@/lib/email";
import {
  getClientIp,
  sanitizeText,
  verifyOriginForCsrf,
} from "@/lib/security";

export async function GET() {
  await connection();
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await prisma.systemSetting.findMany();
  const settings: Record<string, unknown> = {};
  for (const row of rows) {
    try {
      settings[row.key] = JSON.parse(row.value);
    } catch {
      settings[row.key] = row.value;
    }
  }

  return NextResponse.json({
    settings,
    integrations: {
      smtpConfigured: isSmtpConfigured(),
      smtpHost: process.env.SMTP_HOST || null,
      smtpFrom: getSenderAddress(),
      turnstileConfigured: Boolean(
        process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
          process.env.TURNSTILE_SECRET_KEY
      ),
    },
  });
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
    budgetOptions?: string[];
    expectedResponseNotice?: string;
    bookingUrl?: string;
    maxUploadSizeMb?: number;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const updates: Array<{ key: string; value: string }> = [];

  if (Array.isArray(body.budgetOptions) && body.budgetOptions.length > 0) {
    const cleanOptions = body.budgetOptions
      .map((s) => sanitizeText(s, 80))
      .filter(Boolean);
    if (cleanOptions.length > 0) {
      updates.push({
        key: "budget_options",
        value: JSON.stringify(cleanOptions),
      });
    }
  }

  if (typeof body.expectedResponseNotice === "string") {
    updates.push({
      key: "expected_response_notice",
      value: JSON.stringify(sanitizeText(body.expectedResponseNotice, 300)),
    });
  }

  if (typeof body.bookingUrl === "string") {
    const cleanUrl = sanitizeText(body.bookingUrl, 400);
    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      return NextResponse.json(
        { error: "Booking URL must start with http:// or https://" },
        { status: 400 }
      );
    }
    updates.push({
      key: "booking_url",
      value: JSON.stringify(cleanUrl),
    });
  }

  if (typeof body.maxUploadSizeMb === "number") {
    const mb = Math.min(50, Math.max(1, Math.round(body.maxUploadSizeMb)));
    updates.push({
      key: "max_upload_size_mb",
      value: JSON.stringify(mb),
    });
  }

  for (const item of updates) {
    await prisma.systemSetting.upsert({
      where: { key: item.key },
      update: { value: item.value, updatedBy: staff.email },
      create: { key: item.key, value: item.value, updatedBy: staff.email },
    });
  }

  await recordAuditLog({
    staffId: staff.id,
    actorEmail: staff.email,
    action: "SETTINGS_UPDATED",
    resourceType: "SystemSetting",
    details: JSON.stringify(updates.map((u) => u.key)),
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
  });

  return NextResponse.json({ success: true });
}
