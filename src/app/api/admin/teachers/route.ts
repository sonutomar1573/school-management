import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const teachers = await prisma.teacher.findMany({
    where: { isDeleted: false },
    include: {
      assignedSections: { include: { class: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(teachers);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, mobile, email, subjectSpecialization, sectionId } = await req.json();

    if (!name?.trim() || !mobile?.trim()) {
      return NextResponse.json({ error: "Name and mobile are required" }, { status: 400 });
    }

    const cleanEmail = email?.trim().toLowerCase() || null;
    if (cleanEmail && !cleanEmail.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash("Teacher@123", 10);

    const teacher = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          identifier: mobile.trim(),
          passwordHash,
          role: "TEACHER",
        },
      });

      const createdTeacher = await tx.teacher.create({
        data: {
          userId: user.id,
          name: name.trim(),
          mobile: mobile.trim(),
          email: cleanEmail,
          subjectSpecialization: subjectSpecialization?.trim() || null,
        },
      });

      if (sectionId) {
        await tx.section.update({
          where: { id: sectionId },
          data: { classTeacherId: createdTeacher.id },
        });
      }

      return createdTeacher;
    });

    return NextResponse.json(teacher, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Mobile number already registered" }, { status: 409 });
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
      return NextResponse.json({ error: "Teacher ID is required" }, { status: 400 });
    }

    const cleanEmail = email?.trim().toLowerCase() || null;
    if (cleanEmail && !cleanEmail.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    const updated = await prisma.teacher.update({
      where: { id },
      data: { email: cleanEmail },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update teacher email" }, { status: 500 });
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
    return NextResponse.json({ error: "Teacher ID is required" }, { status: 400 });
  }

  try {
    const teacher = await prisma.teacher.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const suffix = `_del_${Date.now()}`;

    await prisma.$transaction([
      prisma.section.updateMany({
        where: { classTeacherId: teacher.id },
        data: { classTeacherId: null },
      }),
      prisma.subject.updateMany({
        where: { teacherId: teacher.id },
        data: { teacherId: null },
      }),
      prisma.user.update({
        where: { id: teacher.userId },
        data: {
          isActive: false,
          identifier: `${teacher.user.identifier}${suffix}`,
        },
      }),
      prisma.teacher.update({
        where: { id: teacher.id },
        data: {
          isDeleted: true,
          mobile: `${teacher.mobile}${suffix}`,
        },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to remove teacher" }, { status: 500 });
  }
}
