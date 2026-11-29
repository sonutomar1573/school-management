"use client";

import { useEffect, useState } from "react";
import {
  IndianRupee,
  QrCode,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Printer,
  Trash2,
  X,
  Check,
  Banknote,
} from "lucide-react";

type ClassItem = { id: string; name: string };
type StudentItem = {
  id: string;
  name: string;
  rollNumber: string;
  class: { name: string };
  section: { name: string };
  user: { identifier: string };
};

type FeeInvoice = {
  id: string;
  receiptNo: string;
  title: string;
  amount: number;
  dueDate: string | null;
  status: "PENDING" | "VERIFYING" | "PAID";
  paymentMode: string | null;
  utrNumber: string | null;
  paidAt: string | null;
  createdAt: string;
  student: {
    name: string;
    rollNumber: string;
    class: { name: string };
    section: { name: string };
    parent: { name: string; mobile: string };
    user: { identifier: string };
  };
};

export default function AdminFeesPage() {
  const [invoices, setInvoices] = useState<FeeInvoice[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);

  // Paytm Business Settings
  const [paytmUpiId, setPaytmUpiId] = useState("");
  const [merchantName, setMerchantName] = useState("SP Public School");
  const [savingPaytm, setSavingPaytm] = useState(false);

  // Assign Fee Form
  const [targetType, setTargetType] = useState<"CLASS" | "STUDENT">("CLASS");
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");

  // Filters & Receipt Modal
  const [filter, setFilter] = useState<"ALL" | "VERIFYING" | "PENDING" | "PAID">("ALL");
  const [receiptInvoice, setReceiptInvoice] = useState<FeeInvoice | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadAll() {
    const [fRes, cRes, sRes] = await Promise.all([
      fetch("/api/admin/fees"),
      fetch("/api/admin/classes"),
      fetch("/api/admin/students"),
    ]);

    if (fRes.ok) {
      const data = await fRes.json();
      setInvoices(data.invoices || []);
      setPaytmUpiId(data.settings?.paytmUpiId || "");
      setMerchantName(data.settings?.merchantName || "SP Public School");
    }
    if (cRes.ok) setClasses(await cRes.json());
    if (sRes.ok) setStudents(await sRes.json());
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSavePaytm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSavingPaytm(true);

    const res = await fetch("/api/admin/fees", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_PAYTM",
        paytmUpiId,
        merchantName,
      }),
    });

    setSavingPaytm(false);
    if (!res.ok) {
      setError("Failed to save Paytm Business settings");
      return;
    }
    setSuccess("Paytm Business UPI settings saved! Students & Parents will see this QR code.");
  }

  async function handleCreateFee(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const res = await fetch("/api/admin/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        amount,
        dueDate: dueDate || null,
        targetType,
        classId,
        studentId,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to generate fee dues");
      return;
    }

    setSuccess(
      targetType === "CLASS"
        ? `Generated "${title}" fee invoices for ${data.count} students.`
        : `Generated "${title}" fee invoice.`
    );
    setTitle("");
    setAmount("");
    setDueDate("");
    loadAll();
  }

  async function handleInvoiceAction(id: string, action: "MARK_PAID" | "REJECT_UTR", paymentMode?: string) {
    setError("");
    setSuccess("");

    const res = await fetch("/api/admin/fees", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, paymentMode }),
    });

    if (!res.ok) {
      setError("Failed to update invoice status");
      return;
    }

    setSuccess(
      action === "MARK_PAID"
        ? "Payment marked as PAID and official receipt generated!"
        : "UTR rejected and invoice reset to Pending."
    );
    loadAll();
  }

  async function handleDeleteInvoice(id: string) {
    if (!window.confirm("Delete this fee invoice?")) return;
    const res = await fetch(`/api/admin/fees?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setSuccess("Fee invoice deleted.");
      loadAll();
    }
  }

  const totalCollected = invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + i.amount, 0);
  const totalPending = invoices
    .filter((i) => i.status !== "PAID")
    .reduce((sum, i) => sum + i.amount, 0);
  const verifyingCount = invoices.filter((i) => i.status === "VERIFYING").length;

  const filteredInvoices =
    filter === "ALL" ? invoices : invoices.filter((i) => i.status === filter);

  return (
    <div className="max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Fee Management & Paytm Business</h1>
        <p className="text-sm text-slate-500 mt-1">
          Connect your Paytm Business UPI ID, assign student fee dues, verify UTR payments, and issue receipts.
        </p>
      </div>

      {error && (
        <div className="p-3.5 text-sm text-red-700 bg-red-50 rounded-xl border border-red-200">{error}</div>
      )}
      {success && (
        <div className="p-3.5 text-sm text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">{success}</div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Collected</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1.5">₹{totalCollected.toLocaleString("en-IN")}</p>
            <p className="text-xs text-slate-400 mt-1">Verified & paid</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Dues</p>
            <p className="text-2xl font-bold text-slate-900 mt-1.5">₹{totalPending.toLocaleString("en-IN")}</p>
            <p className="text-xs text-slate-400 mt-1">Unpaid balance</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Verify Paytm UTR</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1.5">{verifyingCount}</p>
            <p className="text-xs text-slate-400 mt-1">Awaiting approval</p>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Invoices</p>
            <p className="text-2xl font-bold text-slate-900 mt-1.5">{invoices.length}</p>
            <p className="text-xs text-slate-400 mt-1">Generated records</p>
          </div>
          <div className="p-3 rounded-xl bg-sky-50 text-sky-600 border border-sky-100">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Two-Column Setup: Paytm Business Account + Assign Fee */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Paytm Business Configuration */}
        <form onSubmit={handleSavePaytm} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-50 text-sky-600 border border-sky-100">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Paytm Business Merchant Account</h2>
              <p className="text-xs text-slate-500">0% fee direct UPI QR settlement into your Paytm Business account</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Paytm Business UPI ID
              </label>
              <input
                type="text"
                required
                value={paytmUpiId}
                onChange={(e) => setPaytmUpiId(e.target.value)}
                placeholder="e.g. paytmqr281005050101...@paytm or yourname@ptyes"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                School / Merchant Display Name
              </label>
              <input
                type="text"
                required
                value={merchantName}
                onChange={(e) => setMerchantName(e.target.value)}
                placeholder="SP Public School"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPaytm}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 text-white text-sm font-semibold rounded-xl hover:bg-sky-700 transition shadow-sm cursor-pointer"
          >
            {savingPaytm ? "Saving..." : "Save Paytm Business UPI"}
          </button>
        </form>

        {/* Generate Fee Dues */}
        <form onSubmit={handleCreateFee} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Assign New Fee Due</h2>
              <p className="text-xs text-slate-500">Create fee invoices for an entire class or an individual student</p>
            </div>

            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTargetType("CLASS")}
                className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                  targetType === "CLASS" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600"
                }`}
              >
                Whole Class
              </button>
              <button
                type="button"
                onClick={() => setTargetType("STUDENT")}
                className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                  targetType === "STUDENT" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600"
                }`}
              >
                Single Student
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {targetType === "CLASS" ? (
              <select
                required
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select Class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              <select
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select Student</option>
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.user.identifier})
                  </option>
                ))}
              </select>
            )}

            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Fee Title (e.g. Tuition Fee - Dec 2026)"
              className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <input
              type="number"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount in ₹ (e.g. 1500)"
              className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Generate Fee Dues
          </button>
        </form>
      </div>

      {/* Fee Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-900">Fee Ledger & Paytm Verifications</h2>
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "VERIFYING", "PENDING", "PAID"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filter === tab
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <table className="block w-full overflow-x-auto md:table text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="p-4">Receipt No</th>
              <th className="p-4">Student</th>
              <th className="p-4">Fee Title</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Paytm UTR / Mode</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-800">
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  No fee invoices found in this filter.
                </td>
              </tr>
            ) : (
              filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-4 font-mono text-xs font-semibold text-slate-700">{inv.receiptNo}</td>
                  <td className="p-4">
                    <div className="font-semibold text-slate-900">{inv.student.name}</div>
                    <div className="text-xs text-slate-500">
                      {inv.student.class.name}-{inv.student.section.name} • {inv.student.user.identifier}
                    </div>
                  </td>
                  <td className="p-4 font-medium">{inv.title}</td>
                  <td className="p-4 font-bold text-slate-900">₹{inv.amount.toLocaleString("en-IN")}</td>
                  <td className="p-4">
                    {inv.utrNumber ? (
                      <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
                        UTR: {inv.utrNumber}
                      </span>
                    ) : inv.paymentMode ? (
                      <span className="text-xs text-slate-600">{inv.paymentMode}</span>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </td>
                  <td className="p-4">
                    {inv.status === "PAID" && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        PAID
                      </span>
                    )}
                    {inv.status === "VERIFYING" && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        VERIFYING UTR
                      </span>
                    )}
                    {inv.status === "PENDING" && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        PENDING
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-1.5">
                      {inv.status === "VERIFYING" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleInvoiceAction(inv.id, "MARK_PAID", "PAYTM_UPI")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer"
                            title="Approve Paytm UTR"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInvoiceAction(inv.id, "REJECT_UTR")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 rounded-lg hover:bg-amber-100 cursor-pointer"
                            title="Reject Invalid UTR"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}

                      {inv.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => handleInvoiceAction(inv.id, "MARK_PAID", "CASH")}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 rounded-lg cursor-pointer"
                          title="Mark Paid by Cash"
                        >
                          <Banknote className="w-3.5 h-3.5" /> Cash Paid
                        </button>
                      )}

                      {inv.status === "PAID" && (
                        <button
                          type="button"
                          onClick={() => setReceiptInvoice(inv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg hover:bg-indigo-100 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" /> Receipt
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteInvoice(inv.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Delete Invoice"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Printable Official Fee Receipt Modal */}
      {receiptInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{merchantName}</h3>
                <p className="text-xs text-slate-500">Official Fee Payment Receipt</p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptInvoice(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-500">Receipt No:</span>
                <span className="font-mono font-bold text-slate-900">{receiptInvoice.receiptNo}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-500">Student Name:</span>
                <span className="font-semibold text-slate-900">
                  {receiptInvoice.student.name} ({receiptInvoice.student.class.name}-{receiptInvoice.student.section.name})
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-500">Student Login ID:</span>
                <span className="font-mono text-xs text-slate-800">{receiptInvoice.student.user.identifier}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-500">Fee Description:</span>
                <span className="font-medium text-slate-900">{receiptInvoice.title}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-500">Payment Mode:</span>
                <span className="font-medium text-slate-900">
                  {receiptInvoice.paymentMode === "PAYTM_UPI" ? "Paytm Business UPI" : "Cash"}
                  {receiptInvoice.utrNumber ? ` (UTR: ${receiptInvoice.utrNumber})` : ""}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-500">Paid Date:</span>
                <span className="text-slate-900">
                  {receiptInvoice.paidAt ? new Date(receiptInvoice.paidAt).toLocaleDateString("en-IN") : "-"}
                </span>
              </div>
              <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
                <span className="font-bold text-emerald-900">Total Amount Paid</span>
                <span className="text-xl font-extrabold text-emerald-700">
                  ₹{receiptInvoice.amount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReceiptInvoice(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
