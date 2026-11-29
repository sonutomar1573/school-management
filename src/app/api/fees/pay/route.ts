import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get("studentId");
  if (!studentId) {
    return NextResponse.json({ error: "Student ID is required" }, { status: 400 });
  }

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { parent: true },
  });

  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  const isOwner =
    session.role === "ADMIN" ||
    (session.role === "STUDENT" && student.userId === session.userId) ||
    (session.role === "PARENT" && student.parent.userId === session.userId);

  if (!isOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [invoices, settings] = await Promise.all([
    prisma.feeInvoice.findMany({
      where: { studentId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.schoolSetting.findUnique({ where: { id: "default" } }),
  ]);

  return NextResponse.json({
    invoices,
    paytmUpiId: settings?.paytmUpiId || process.env.PAYTM_UPI_ID || "",
    merchantName: settings?.merchantName || "SP Public School",
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || (session.role !== "STUDENT" && session.role !== "PARENT")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { invoiceId, utrNumber } = await req.json();
    const cleanUtr = utrNumber?.trim().toUpperCase();

    if (!invoiceId || !cleanUtr || cleanUtr.length < 6) {
      return NextResponse.json(
        { error: "Please enter a valid Paytm / UPI Transaction ID (UTR)" },
        { status: 400 }
      );
    }

    const invoice = await prisma.feeInvoice.findUnique({
      where: { id: invoiceId },
      include: { student: { include: { parent: true } } },
    });

    if (!invoice) {
      return NextResponse.json({ error: "Fee invoice not found" }, { status: 404 });
    }

    const isOwner =
      (session.role === "STUDENT" && invoice.student.userId === session.userId) ||
      (session.role === "PARENT" && invoice.student.parent.userId === session.userId);

    if (!isOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.feeInvoice.update({
      where: { id: invoiceId },
      data: {
        status: "VERIFYING",
        paymentMode: "PAYTM_UPI",
        utrNumber: cleanUtr,
      },
    });

    return NextResponse.json({ success: true, invoice: updated });
  } catch {
    return NextResponse.json({ error: "Failed to submit Paytm payment details" }, { status: 500 });
  }
}
