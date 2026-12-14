import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getAuthenticatedStaff } from "@/lib/auth";

export async function GET() {
  await connection();
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: staff,
  });
}
