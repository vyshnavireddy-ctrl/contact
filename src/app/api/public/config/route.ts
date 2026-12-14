import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { DEFAULT_BUDGET_OPTIONS, SITE_CONFIG } from "@/lib/constants";
import { createCaptchaChallenge } from "@/lib/security";

export async function GET() {
  await connection();
  await ensureDatabaseSeeded();

  const settings = await prisma.systemSetting.findMany({
    where: {
      key: {
        in: [
          "budget_options",
          "booking_url",
          "max_upload_size_mb",
          "expected_response_notice",
        ],
      },
    },
  });

  const map = new Map(settings.map((s) => [s.key, s.value]));

  let budgetOptions: string[] = [...DEFAULT_BUDGET_OPTIONS];
  try {
    const parsed = JSON.parse(map.get("budget_options") || "[]");
    if (Array.isArray(parsed) && parsed.length > 0) {
      budgetOptions = parsed.map(String);
    }
  } catch {
    // keep default
  }

  let bookingUrl = SITE_CONFIG.routes.booking;
  try {
    const parsed = JSON.parse(map.get("booking_url") || '""');
    if (typeof parsed === "string") bookingUrl = parsed;
  } catch {
    // keep default
  }

  let maxUploadSizeMb = Number(process.env.MAX_UPLOAD_SIZE_MB || "10");
  try {
    const parsed = Number(JSON.parse(map.get("max_upload_size_mb") || "10"));
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 50) {
      maxUploadSizeMb = parsed;
    }
  } catch {
    // keep default
  }

  let expectedResponseNotice = "";
  try {
    const parsed = JSON.parse(map.get("expected_response_notice") || '""');
    if (typeof parsed === "string") expectedResponseNotice = parsed;
  } catch {
    // keep default
  }

  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null;
  const challenge = turnstileSiteKey ? null : createCaptchaChallenge();

  return NextResponse.json({
    budgetOptions,
    bookingUrl,
    maxUploadSizeMb,
    expectedResponseNotice,
    turnstileSiteKey,
    challenge: challenge
      ? { question: challenge.question, token: challenge.token }
      : null,
  });
}
