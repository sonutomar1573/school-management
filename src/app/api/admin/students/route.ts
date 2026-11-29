import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const students = await prisma.student.findMany({
    where: { isDeleted: false },
    include: {
      user: { select: { identifier: true } },
      class: true,
      section: true,
      parent: true,
    },
    orderBy: [{ class: { name: "asc" } }, { section: { name: "asc" } }, { rollNumber: "asc" }],
  });

  return NextResponse.json(students);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, email, rollNumber, classId, sectionId, parentName, parentMobile, address } = await req.json();

    if (!name?.trim() || !rollNumber?.trim() || !classId || !sectionId || !parentName?.trim() || !parentMobile?.trim()) {
      return NextResponse.json({ error: "All required fields must be filled" }, { status: 400 });
    }

    const cleanEmail = email?.trim().toLowerCase() || null;
    if (cleanEmail && !cleanEmail.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    const [cls, sec] = await Promise.all([
      prisma.class.findUnique({ where: { id: classId } }),
      prisma.section.findUnique({ where: { id: sectionId } }),
    ]);

    if (!cls || !sec) {
      return NextResponse.json({ error: "Invalid class or section" }, { status: 400 });
    }

    const studentLoginId = `${cls.name.replace(/\s+/g, "").toUpperCase()}-${sec.name}-${rollNumber.trim()}`;
    const studentHash = await bcrypt.hash("Student@123", 10);
    const parentHash = await bcrypt.hash("Parent@123", 10);

    const student = await prisma.$transaction(async (tx) => {
      let parent = await tx.parent.findUnique({ where: { mobile: parentMobile.trim() } });

      if (!parent) {
        const parentUser = await tx.user.create({
          data: {
            identifier: parentMobile.trim(),
            passwordHash: parentHash,
            role: "PARENT",
          },
        });
        parent = await tx.parent.create({
          data: {
            userId: parentUser.id,
            name: parentName.trim(),
            mobile: parentMobile.trim(),
          },
        });
      }

      const studentUser = await tx.user.create({
        data: {
          identifier: studentLoginId,
          passwordHash: studentHash,
          role: "STUDENT",
        },
      });

      return tx.student.create({
        data: {
          userId: studentUser.id,
          rollNumber: rollNumber.trim(),
          name: name.trim(),
          email: cleanEmail,
          address: address?.trim() || null,
          classId,
          sectionId,
          parentId: parent.id,
        },
      });
    });

    return NextResponse.json({ student, studentLoginId }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Roll number already exists in this class/section, or parent mobile conflict" },
      { status: 409 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, email } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Student ID is required" }, { status: 400 });
    }

    const cleanEmail = email?.trim().toLowerCase() || null;
    if (cleanEmail && !cleanEmail.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    const updated = await prisma.student.update({
      where: { id },
      data: { email: cleanEmail },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update student email" }, { status: 500 });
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
    return NextResponse.json({ error: "Student ID is required" }, { status: 400 });
  }

  try {
    const student = await prisma.student.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const suffix = `_del_${Date.now()}`;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: student.userId },
        data: {
          isActive: false,
          identifier: `${student.user.identifier}${suffix}`,
        },
      }),
      prisma.student.update({
        where: { id: student.id },
        data: {
          isDeleted: true,
          rollNumber: `${student.rollNumber}${suffix}`,
        },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to remove student" }, { status: 500 });
  }
}
