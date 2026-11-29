"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";

type Subject = { id: string; name: string };
type Section = { id: string; name: string; class: { name: string; subjects: Subject[] } };
type Exam = { id: string; name: string };
type Student = { id: string; rollNumber: string; name: string };

export default function TeacherMarksPage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [sectionId, setSectionId] = useState("");
  const [examId, setExamId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [maxMarks, setMaxMarks] = useState("100");
  const [students, setStudents] = useState<Student[]>([]);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [savedMsg, setSavedMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadData(secId: string, exId: string, subId: string) {
    const q = new URLSearchParams();
    if (secId) q.set("sectionId", secId);
    if (exId) q.set("examId", exId);
    if (subId) q.set("subjectId", subId);

    const res = await fetch(`/api/teacher/marks?${q.toString()}`);
    if (!res.ok) return;
    const data = await res.json();

    setSections(data.sections);
    setExams(data.exams);
    const activeSec = secId || data.sections[0]?.id || "";
    const activeEx = exId || data.exams[0]?.id || "";
    if (!secId && activeSec) setSectionId(activeSec);
    if (!exId && activeEx) setExamId(activeEx);

    const currentSecObj = data.sections.find((s: Section) => s.id === activeSec);
    const activeSub = subId || currentSecObj?.class.subjects[0]?.id || "";
    if (!subId && activeSub) setSubjectId(activeSub);

    setStudents(data.students);
    const map: Record<string, string> = {};
    data.students.forEach((st: Student) => {
      map[st.id] = data.marksMap[st.id] !== undefined ? String(data.marksMap[st.id]) : "";
    });
    setScores(map);
  }

  useEffect(() => {
    loadData(sectionId, examId, subjectId);
  }, [sectionId, examId, subjectId]);

  const currentSection = sections.find((s) => s.id === sectionId);
  const subjects = currentSection?.class.subjects || [];

  async function handleSave() {
    setSavedMsg("");
    const entries = students
      .filter((s) => scores[s.id] !== "")
      .map((s) => ({ studentId: s.id, marksObtained: Number(scores[s.id]) }));

    if (!examId || !subjectId || entries.length === 0) return;

    setSaving(true);
    const res = await fetch("/api/teacher/marks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examId, subjectId, maxMarks: Number(maxMarks), entries }),
    });
    setSaving(false);
    if (res.ok) setSavedMsg("Marks saved successfully!");
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Enter Student Marks</h1>
        <p className="text-sm text-slate-500 mt-1">Select an exam, class section, and subject to record student scores.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <select
          value={examId}
          onChange={(e) => setExamId(e.target.value)}
          className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Select Exam</option>
          {exams.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.name}
            </option>
          ))}
        </select>

        <select
          value={sectionId}
          onChange={(e) => {
            setSectionId(e.target.value);
            setSubjectId("");
          }}
          className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.class.name} - Section {s.name}
            </option>
          ))}
        </select>

        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Select Subject</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          value={maxMarks}
          onChange={(e) => setMaxMarks(e.target.value)}
          placeholder="Max Marks"
          className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />

        <button
          onClick={handleSave}
          disabled={saving || students.length === 0}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition shadow-sm cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Marks"}
        </button>
      </div>

      {savedMsg && (
        <div className="p-3.5 text-sm text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">
          {savedMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="block w-full overflow-x-auto md:table text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="p-4">Roll No</th>
              <th className="p-4">Student Name</th>
              <th className="p-4">Marks Obtained (out of {maxMarks})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {students.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-8 text-center text-slate-400">
                  No students found.
                </td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-4 font-semibold text-slate-900">{s.rollNumber}</td>
                  <td className="p-4 font-medium text-slate-800">{s.name}</td>
                  <td className="p-4">
                    <input
                      type="number"
                      min="0"
                      max={maxMarks}
                      value={scores[s.id] ?? ""}
                      onChange={(e) => setScores((prev) => ({ ...prev, [s.id]: e.target.value }))}
                      placeholder="Enter marks"
                      className="w-36 px-3.5 py-2 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
