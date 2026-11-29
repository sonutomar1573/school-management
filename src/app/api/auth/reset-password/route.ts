import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { identifier, otp, newPassword } = await req.json();
    const rawId = identifier?.trim();
    const cleanOtp = otp?.trim();

    if (!rawId || !cleanOtp || !newPassword) {
      return NextResponse.json({ error: "User ID, OTP, and new password are required" }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ error: "New password must be at least 6 characters long" }, { status: 400 });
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
    });

    if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
      return NextResponse.json({ error: "No active OTP found. Please generate a new OTP first." }, { status: 400 });
    }

    if (new Date() > user.resetOtpExpires) {
      return NextResponse.json({ error: "OTP has expired. Please generate a new 6-digit OTP." }, { status: 400 });
    }

    const isOtpValid = await bcrypt.compare(cleanOtp, user.resetOtpHash);
    if (!isOtpValid) {
      return NextResponse.json({ error: "Invalid OTP. Please check the 6-digit code and try again." }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetOtpHash: null,
        resetOtpExpires: null,
      },
    });

    return NextResponse.json({ success: true, message: "Password changed successfully!" });
  } catch {
    return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
  }
}
