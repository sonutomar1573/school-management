import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!domain) return "******";
  const visible = name.slice(0, 2);
  return `${visible}***@${domain}`;
}

function maskMobile(mobile: string) {
  const clean = mobile.trim();
  if (clean.length <= 4) return "****";
  return `${"*".repeat(clean.length - 4)}${clean.slice(-4)}`;
}

export async function POST(req: Request) {
  try {
    const { identifier } = await req.json();
    const rawId = identifier?.trim();

    if (!rawId) {
      return NextResponse.json({ error: "Please enter your User ID (Email, Mobile, or Roll ID)" }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        isActive: true,
        OR: [
          { identifier: rawId },
          { identifier: rawId.toLowerCase() },
          { identifier: rawId.toUpperCase() },
        ],
      },
      include: {
        teacher: true,
        student: { include: { parent: true } },
        parent: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "No active account found with this User ID" }, { status: 404 });
    }

    let destination = maskEmail(user.identifier);
    if (user.role === "TEACHER" && user.teacher?.mobile) {
      destination = `Mobile ${maskMobile(user.teacher.mobile)}`;
    } else if (user.role === "PARENT" && user.parent?.mobile) {
      destination = `Mobile ${maskMobile(user.parent.mobile)}`;
    } else if (user.role === "STUDENT" && user.student?.parent?.mobile) {
      destination = `Guardian Mobile ${maskMobile(user.student.parent.mobile)}`;
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const resetOtpHash = await bcrypt.hash(otp, 10);
    const resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetOtpHash, resetOtpExpires },
    });

    return NextResponse.json({
      success: true,
      identifier: user.identifier,
      role: user.role,
      destination,
      demoOtp: otp,
      expiresInMinutes: 10,
    });
  } catch {
    return NextResponse.json({ error: "Failed to generate OTP" }, { status: 500 });
  }
}
