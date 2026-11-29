import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { classId, name } = await req.json();
    if (!classId || !name?.trim()) {
      return NextResponse.json({ error: "Class and section name are required" }, { status: 400 });
    }

    const section = await prisma.section.create({
      data: { classId, name: name.trim().toUpperCase() },
    });

    return NextResponse.json(section, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Section already exists in this class" }, { status: 409 });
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
    return NextResponse.json({ error: "Section ID is required" }, { status: 400 });
  }

  try {
    const [activeStudents, totalStudents, attendanceCount] = await Promise.all([
      prisma.student.count({ where: { sectionId: id, isDeleted: false } }),
      prisma.student.count({ where: { sectionId: id } }),
      prisma.attendance.count({ where: { sectionId: id } }),
    ]);

    if (activeStudents > 0) {
      return NextResponse.json(
        { error: "Cannot remove section while students are enrolled in it. Remove those students first." },
        { status: 400 }
      );
    }

    if (totalStudents > 0 || attendanceCount > 0) {
      return NextResponse.json(
        { error: "Cannot remove section because historical student or attendance records exist for it." },
        { status: 400 }
      );
    }

    await prisma.section.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to remove section" }, { status: 500 });
  }
}
