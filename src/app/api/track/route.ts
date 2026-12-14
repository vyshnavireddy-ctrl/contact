import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, isValidEmail, sanitizeText } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit({
      key: `track:lookup:${ip}`,
      limit: 15,
      windowMs: 5 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many tracking requests. Please retry in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      referenceId?: string;
      email?: string;
    } | null;

    const referenceId = sanitizeText(body?.referenceId, 40).toUpperCase();
    const email = sanitizeText(body?.email, 254).toLowerCase();

    if (!/^CXA-\d{4}-\d{6}$/.test(referenceId)) {
      return NextResponse.json(
        { error: "Please enter a valid Reference ID (format: CXA-2026-000001)." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter the verified email address used for this enquiry." },
        { status: 400 }
      );
    }

    const enquiry = await prisma.enquiry.findUnique({
      where: { referenceId },
      include: {
        department: {
          select: { name: true },
        },
        history: {
          where: { isInternal: false },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            action: true,
            fieldChanged: true,
            newValue: true,
            note: true,
            createdAt: true,
          },
        },
      },
    });

    // Constant-shape error so unauthorized callers cannot enumerate IDs
    if (!enquiry || enquiry.email.toLowerCase() !== email) {
      return NextResponse.json(
        {
          error:
            "No matching enquiry found for that Reference ID and email address combination.",
        },
        { status: 404 }
      );
    }

    // Strict data minimization: never expose internal notes, staff details, other enquiries, or sensitive security report payloads
    return NextResponse.json({
      referenceId: enquiry.referenceId,
      status: enquiry.status,
      category: enquiry.category,
      subject: enquiry.isRestricted
        ? "Confidential Security Submission (Details Protected)"
        : enquiry.subject,
      departmentName: enquiry.department.name,
      preferredMethod: enquiry.preferredMethod,
      isRestricted: enquiry.isRestricted,
      createdAt: enquiry.createdAt,
      updatedAt: enquiry.updatedAt,
      timeline: enquiry.history.map((item) => ({
        id: item.id,
        action: item.action,
        status: item.newValue,
        message: enquiry.isRestricted
          ? item.action === "ENQUIRY_CREATED"
            ? "Security disclosure received through restricted intake."
            : `Status updated to ${item.newValue || enquiry.status}.`
          : item.note || `Update: ${item.action}`,
        createdAt: item.createdAt,
      })),
    });
  } catch (err) {
    console.error("Track enquiry error:", err);
    return NextResponse.json(
      { error: "Unable to retrieve enquiry status." },
      { status: 500 }
    );
  }
}
