import { NextResponse } from "next/server";
import {
  getAuthenticatedStaff,
  recordAuditLog,
  revokeCurrentAdminSession,
} from "@/lib/auth";
import { getClientIp, verifyOriginForCsrf } from "@/lib/security";

export async function POST(request: Request) {
  if (!verifyOriginForCsrf(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const staff = await getAuthenticatedStaff();
  await revokeCurrentAdminSession();

  if (staff) {
    await recordAuditLog({
      staffId: staff.id,
      actorEmail: staff.email,
      action: "ADMIN_LOGOUT",
      resourceType: "Staff",
      resourceId: staff.id,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent"),
    });
  }

  return NextResponse.json({ success: true });
}
