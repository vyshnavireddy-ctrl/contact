import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "codexa_admin_session";
const SESSION_TTL_HOURS = 12;

export type StaffRole = "SUPER_ADMIN" | "ADMIN" | "STAFF" | "SECURITY_OFFICER";

function hashToken(token: string): string {
  const secret =
    process.env.SESSION_SECRET ||
    "codexa-fallback-dev-secret-do-not-use-in-production";
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createAdminSession(
  staffId: string,
  ipAddress?: string,
  userAgent?: string
): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);

  await prisma.adminSession.create({
    data: {
      tokenHash,
      staffId,
      ipAddress: ipAddress?.slice(0, 120),
      userAgent: userAgent?.slice(0, 250),
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return { rawToken, expiresAt };
}

export async function revokeCurrentAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const tokenHash = hashToken(token);
    await prisma.adminSession.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getAuthenticatedStaff() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const session = await prisma.adminSession.findUnique({
    where: { tokenHash },
    include: {
      staff: {
        include: {
          department: true,
        },
      },
    },
  });

  if (!session) return null;
  if (session.revokedAt || session.expiresAt < new Date()) return null;
  if (!session.staff || !session.staff.isActive) return null;

  return {
    id: session.staff.id,
    name: session.staff.name,
    email: session.staff.email,
    role: session.staff.role as StaffRole,
    departmentId: session.staff.departmentId,
    departmentName: session.staff.department?.name ?? null,
    sessionId: session.id,
  };
}

export function canAccessRestrictedSecurity(role: StaffRole): boolean {
  return role === "SUPER_ADMIN" || role === "SECURITY_OFFICER";
}

export async function recordAuditLog(params: {
  staffId?: string | null;
  actorEmail?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        staffId: params.staffId ?? null,
        actorEmail: params.actorEmail ?? null,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId ?? null,
        details: params.details ?? null,
        ipAddress: params.ipAddress ?? null,
        userAgent: params.userAgent ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to record audit log:", err);
  }
}
