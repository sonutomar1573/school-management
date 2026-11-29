import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!domain) return "******";
  const visible = name.slice(0, 2);
  return `${visible}***@${domain}`;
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
        student: true,
        parent: {
          include: {
            students: { where: { isDeleted: false } },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "No active account found with this User ID" }, { status: 404 });
    }

    let targetEmail: string | null = null;
    if (user.role === "ADMIN" && user.identifier.includes("@")) {
      targetEmail = user.identifier;
    } else if (user.role === "TEACHER") {
      targetEmail = user.teacher?.email || null;
    } else if (user.role === "STUDENT") {
      targetEmail = user.student?.email || null;
    } else if (user.role === "PARENT") {
      targetEmail = user.parent?.students.find((s) => s.email)?.email || null;
    }

    if (!targetEmail || !targetEmail.includes("@")) {
      return NextResponse.json(
        { error: "No email ID registered for this account. Ask Admin to add your email ID first." },
        { status: 400 }
      );
    }

    const smtpUser = process.env.SMTP_EMAIL;
    const smtpPass = process.env.SMTP_APP_PASSWORD;

    if (!smtpUser || !smtpPass) {
      return NextResponse.json(
        { error: "Email OTP service is not configured yet. Add SMTP_EMAIL and SMTP_APP_PASSWORD in .env and Vercel." },
        { status: 500 }
      );
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const resetOtpHash = await bcrypt.hash(otp, 10);
    const resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetOtpHash, resetOtpExpires },
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"SP Public School" <${smtpUser}>`,
      to: targetEmail,
      subject: "SP Public School — Password Reset OTP",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #1e293b; margin: 0 0 8px;">SP Public School</h2>
          <p style="color: #475569; font-size: 14px; margin: 0 0 20px;">
            Use the following 6-digit verification code to change the password for User ID <strong>${user.identifier}</strong>:
          </p>
          <div style="background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 20px;">
            <span style="font-family: monospace; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #4338ca;">
              ${otp}
            </span>
          </div>
          <p style="color: #64748b; font-size: 12px; margin: 0;">
            This OTP expires in 10 minutes. If you did not request a password change, you can ignore this email.
          </p>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      identifier: user.identifier,
      destination: maskEmail(targetEmail),
      expiresInMinutes: 10,
    });
  } catch {
    return NextResponse.json({ error: "Failed to send OTP email. Check SMTP credentials." }, { status: 500 });
  }
}
