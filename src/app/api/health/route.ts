import fs from "fs/promises";
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { isSmtpConfigured } from "@/lib/email";
import { getPrivateUploadDir } from "@/lib/security";

export async function GET() {
  await connection();
  const checkedAt = new Date().toISOString();

  let databaseOk = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    databaseOk = true;
  } catch {
    databaseOk = false;
  }

  let storageOk = false;
  try {
    const dir = getPrivateUploadDir();
    await fs.mkdir(dir, { recursive: true });
    await fs.access(dir);
    storageOk = true;
  } catch {
    storageOk = false;
  }

  const smtpConfigured = isSmtpConfigured();

  return NextResponse.json({
    status: databaseOk && storageOk ? "OPERATIONAL" : "DEGRADED",
    checkedAt,
    services: {
      contactIntakeApi: { status: "OPERATIONAL" },
      database: { status: databaseOk ? "OPERATIONAL" : "DEGRADED" },
      privateStorage: { status: storageOk ? "OPERATIONAL" : "DEGRADED" },
      emailDelivery: {
        status: smtpConfigured ? "CONFIGURED" : "UNCONFIGURED",
        note: smtpConfigured
          ? "SMTP transport configured via environment variables."
          : "SMTP credentials not set; enquiries still save to database and log pending email notifications without simulation.",
      },
    },
  });
}
