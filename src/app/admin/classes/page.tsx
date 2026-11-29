"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";

type Section = { id: string; name: string; _count: { students: number } };
type ClassItem = { id: string; name: string; sections: Section[] };
type SubjectItem = { id: string; name: string; classId: string };

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [className, setClassName] = useState("");
  const [sectionInputs, setSectionInputs] = useState<Record<string, string>>({});
  const [subjectInputs, setSubjectInputs] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    const [cRes, sRes] = await Promise.all([
      fetch("/api/admin/classes"),
      fetch("/api/admin/subjects"),
    ]);
    if (cRes.ok) setClasses(await cRes.json());
    if (sRes.ok) setSubjects(await sRes.json());
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddClass(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const res = await fetch("/api/admin/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: className }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
      return;
    }
    setClassName("");
    loadData();
  }

  async function handleAddSection(classId: string) {
    const name = sectionInputs[classId];
    if (!name?.trim()) return;
    setError("");
    setSuccess("");

    const res = await fetch("/api/admin/sections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId, name }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
      return;
    }
    setSectionInputs((prev) => ({ ...prev, [classId]: "" }));
    loadData();
  }

  async function handleRemoveSection(sec: Section, clsName: string) {
    if (!window.confirm(`Remove Section ${sec.name} from ${clsName}?`)) return;
    setError("");
    setSuccess("");

    const res = await fetch(`/api/admin/sections?id=${sec.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to remove section");
      return;
    }
    setSuccess(`Removed Section ${sec.name} from ${clsName}.`);
    loadData();
  }

  async function handleAddSubject(classId: string) {
    const name = subjectInputs[classId];
    if (!name?.trim()) return;
    setError("");
    setSuccess("");

    const res = await fetch("/api/admin/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId, name }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
      return;
    }
    setSubjectInputs((prev) => ({ ...prev, [classId]: "" }));
    loadData();
  }

  async function handleRemoveSubject(sub: SubjectItem, clsName: string) {
    if (!window.confirm(`Remove subject "${sub.name}" from ${clsName}?`)) return;
    setError("");
    setSuccess("");

    const res = await fetch(`/api/admin/subjects?id=${sub.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to remove subject");
      return;
    }
    setSuccess(`Removed subject "${sub.name}" from ${clsName}.`);
    loadData();
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Classes, Sections & Subjects</h1>
        <p className="text-sm text-slate-500 mt-1">Configure grades and add or remove sections and subjects per class.</p>
      </div>

      {error && (
        <div className="p-3.5 text-sm text-red-700 bg-red-50 rounded-xl border border-red-200">{error}</div>
      )}
      {success && (
        <div className="p-3.5 text-sm text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">{success}</div>
      )}

      <form onSubmit={handleAddClass} className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <input
          type="text"
          value={className}
          onChange={(e) => setClassName(e.target.value)}
          placeholder="Enter class name (e.g., Class 1, Class 10)"
          className="flex-1 px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Class
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {classes.map((cls) => {
          const classSubjects = subjects.filter((s) => s.classId === cls.id);
          return (
            <div key={cls.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-slate-900">{cls.name}</h2>
              </div>

              {/* Sections */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">Sections</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {cls.sections.length === 0 ? (
                    <span className="text-xs text-slate-400">No sections yet</span>
                  ) : (
                    cls.sections.map((sec) => (
                      <span
                        key={sec.id}
                        className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-100"
                      >
                        Section {sec.name} ({sec._count.students})
                        <button
                          type="button"
                          onClick={() => handleRemoveSection(sec, cls.name)}
                          title={`Remove Section ${sec.name}`}
                          className="p-0.5 rounded-full hover:bg-red-100 hover:text-red-600 transition cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sectionInputs[cls.id] || ""}
                    onChange={(e) => setSectionInputs((prev) => ({ ...prev, [cls.id]: e.target.value }))}
                    placeholder="Add section (A, B...)"
                    className="flex-1 px-3 py-1.5 text-sm border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSection(cls.id)}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
                  >
                    Add Section
                  </button>
                </div>
              </div>

              {/* Subjects */}
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">Subjects</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {classSubjects.length === 0 ? (
                    <span className="text-xs text-slate-400">No subjects added yet</span>
                  ) : (
                    classSubjects.map((sub) => (
                      <span
                        key={sub.id}
                        className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-100"
                      >
                        {sub.name}
                        <button
                          type="button"
                          onClick={() => handleRemoveSubject(sub, cls.name)}
                          title={`Remove ${sub.name}`}
                          className="p-0.5 rounded-full hover:bg-red-100 hover:text-red-600 transition cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={subjectInputs[cls.id] || ""}
                    onChange={(e) => setSubjectInputs((prev) => ({ ...prev, [cls.id]: e.target.value }))}
                    placeholder="Add subject (Maths, Science...)"
                    className="flex-1 px-3 py-1.5 text-sm border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSubject(cls.id)}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition cursor-pointer"
                  >
                    Add Subject
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
