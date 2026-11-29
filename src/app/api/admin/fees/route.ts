import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [invoices, settings] = await Promise.all([
    prisma.feeInvoice.findMany({
      include: {
        student: {
          include: {
            class: true,
            section: true,
            parent: true,
            user: { select: { identifier: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.schoolSetting.upsert({
      where: { id: "default" },
      update: {},
      create: {
        id: "default",
        paytmUpiId: process.env.PAYTM_UPI_ID || "",
        merchantName: "SP Public School",
      },
    }),
  ]);

  return NextResponse.json({ invoices, settings });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { title, amount, dueDate, targetType, classId, studentId } = await req.json();
    const numericAmount = Number(amount);

    if (!title?.trim() || !numericAmount || numericAmount <= 0) {
      return NextResponse.json({ error: "Fee title and valid amount are required" }, { status: 400 });
    }

    const parsedDueDate = dueDate ? new Date(dueDate) : null;
    const stamp = Date.now().toString().slice(-6);

    if (targetType === "CLASS") {
      if (!classId) {
        return NextResponse.json({ error: "Please select a class" }, { status: 400 });
      }

      const students = await prisma.student.findMany({
        where: { classId, isDeleted: false },
        select: { id: true },
      });

      if (students.length === 0) {
        return NextResponse.json({ error: "No active students found in this class" }, { status: 400 });
      }

      await prisma.$transaction(
        students.map((st, idx) =>
          prisma.feeInvoice.create({
            data: {
              receiptNo: `SP-${stamp}-${idx + 1}`,
              title: title.trim(),
              amount: numericAmount,
              dueDate: parsedDueDate,
              studentId: st.id,
            },
          })
        )
      );

      return NextResponse.json({ success: true, count: students.length }, { status: 201 });
    }

    if (!studentId) {
      return NextResponse.json({ error: "Please select a student" }, { status: 400 });
    }

    const invoice = await prisma.feeInvoice.create({
      data: {
        receiptNo: `SP-${stamp}-1`,
        title: title.trim(),
        amount: numericAmount,
        dueDate: parsedDueDate,
        studentId,
      },
    });

    return NextResponse.json({ success: true, invoice }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to generate fee invoice" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (body.action === "SAVE_PAYTM") {
      const updated = await prisma.schoolSetting.upsert({
        where: { id: "default" },
        update: {
          paytmUpiId: body.paytmUpiId?.trim() || "",
          merchantName: body.merchantName?.trim() || "SP Public School",
        },
        create: {
          id: "default",
          paytmUpiId: body.paytmUpiId?.trim() || "",
          merchantName: body.merchantName?.trim() || "SP Public School",
        },
      });
      return NextResponse.json(updated);
    }

    if (body.action === "MARK_PAID") {
      const updated = await prisma.feeInvoice.update({
        where: { id: body.id },
        data: {
          status: "PAID",
          paymentMode: body.paymentMode || "PAYTM_UPI",
          paidAt: new Date(),
        },
      });
      return NextResponse.json(updated);
    }

    if (body.action === "REJECT_UTR") {
      const updated = await prisma.feeInvoice.update({
        where: { id: body.id },
        data: {
          status: "PENDING",
          paymentMode: null,
          utrNumber: null,
        },
      });
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to update fee record" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Invoice ID is required" }, { status: 400 });
  }

  try {
    await prisma.feeInvoice.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete fee invoice" }, { status: 500 });
  }
}
