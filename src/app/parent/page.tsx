import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import StudentReportView from "@/components/StudentReportView";
import StudentFeesSection from "@/components/StudentFeesSection";
import { Users, Phone, GraduationCap } from "lucide-react";

export default async function ParentDashboard() {
  const session = await getSession();

  const parent = await prisma.parent.findUnique({
    where: { userId: session?.userId },
    include: {
      students: {
        where: { isDeleted: false },
        include: {
          class: true,
          section: true,
          parent: true,
          attendance: { orderBy: { date: "desc" } },
          marks: { include: { exam: true, subject: true } },
        },
      },
    },
  });

  if (!parent) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500">
        Parent record not found.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Guardian Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-violet-950 to-indigo-950 text-white p-6 md:p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-300 bg-white/10 px-3 py-1 rounded-full">
              <Users className="w-3.5 h-3.5" />
              Guardian Overview
            </span>
            <h2 className="text-2xl md:text-3xl font-bold mt-2">Welcome, {parent.name}</h2>
            <p className="text-sm text-slate-300 mt-1">
              Registered Mobile: <strong className="text-white">{parent.mobile}</strong> • Viewing live attendance and term results.
            </p>
          </div>

          <div className="bg-white/10 border border-white/15 rounded-2xl px-5 py-3.5 backdrop-blur-sm flex items-center gap-3">
            <GraduationCap className="w-6 h-6 text-violet-300" />
            <div>
              <p className="text-xs uppercase tracking-wider text-violet-200">Linked Students</p>
              <p className="text-2xl font-bold">{parent.students.length}</p>
            </div>
          </div>
        </div>
      </div>

      {parent.students.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200/80 text-center text-slate-500 text-sm">
          No active students linked to this account.
        </div>
      ) : (
        <div className="space-y-10">
          {parent.students.map((student) => (
            <div key={student.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-5 py-3.5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-600"></span>
                  <h3 className="font-bold text-slate-900">{student.name}</h3>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
                    {student.class.name} - Section {student.section.name} (Roll {student.rollNumber})
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Phone className="w-3.5 h-3.5" /> {parent.mobile}
                </span>
              </div>

              <StudentFeesSection studentId={student.id} studentName={student.name} classLabel={`${student.class.name}-${student.section.name}`} />

              <StudentReportView student={student} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
