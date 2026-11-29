"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  IndianRupee,
  QrCode,
  CheckCircle2,
  Clock,
  Printer,
  X,
  ExternalLink,
} from "lucide-react";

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
};

export default function StudentFeesSection({
  studentId,
  studentName,
  classLabel,
}: {
  studentId: string;
  studentName: string;
  classLabel: string;
}) {
  const [invoices, setInvoices] = useState<FeeInvoice[]>([]);
  const [paytmUpiId, setPaytmUpiId] = useState("");
  const [merchantName, setMerchantName] = useState("SP Public School");
  const [activeInvoice, setActiveInvoice] = useState<FeeInvoice | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [upiLink, setUpiLink] = useState("");
  const [utrInput, setUtrInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receiptInvoice, setReceiptInvoice] = useState<FeeInvoice | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function loadFees() {
    const res = await fetch(`/api/fees/pay?studentId=${studentId}`);
    if (!res.ok) return;
    const data = await res.json();
    setInvoices(data.invoices || []);
    setPaytmUpiId(data.paytmUpiId || "");
    setMerchantName(data.merchantName || "SP Public School");
  }

  useEffect(() => {
    loadFees();
  }, [studentId]);

  async function openPaytmModal(inv: FeeInvoice) {
    setErr("");
    setMsg("");
    setUtrInput("");
    setActiveInvoice(inv);

    if (paytmUpiId) {
      const link = `upi://pay?pa=${encodeURIComponent(paytmUpiId)}&pn=${encodeURIComponent(
        merchantName
      )}&am=${inv.amount}&cu=INR&tn=${encodeURIComponent(`${inv.receiptNo} ${studentName}`)}`;
      setUpiLink(link);
      const dataUrl = await QRCode.toDataURL(link, { width: 220, margin: 2 });
      setQrDataUrl(dataUrl);
    } else {
      setUpiLink("");
      setQrDataUrl("");
    }
  }

  async function handleSubmitUtr(e: React.FormEvent) {
    e.preventDefault();
    if (!activeInvoice) return;
    setErr("");
    setSubmitting(true);

    const res = await fetch("/api/fees/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invoiceId: activeInvoice.id,
        utrNumber: utrInput,
      }),
    });

    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setErr(data.error || "Failed to submit UTR");
      return;
    }

    setActiveInvoice(null);
    setMsg("Paytm UTR submitted! Your receipt will unlock as soon as Admin verifies the payment.");
    loadFees();
  }

  const totalDue = invoices
    .filter((i) => i.status !== "PAID")
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-sky-50 text-sky-600 border border-sky-100">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">School Fees & Paytm Payments</h3>
            <p className="text-xs text-slate-500">Pay pending fees via Paytm Business UPI QR and download receipts</p>
          </div>
        </div>

        <span
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
            totalDue > 0
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          {totalDue > 0 ? `Total Due: ₹${totalDue.toLocaleString("en-IN")}` : "All Fees Cleared"}
        </span>
      </div>

      {msg && (
        <div className="m-4 p-3.5 text-sm text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">
          {msg}
        </div>
      )}

      <table className="block w-full overflow-x-auto md:table text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="p-4">Receipt No</th>
            <th className="p-4">Fee Title</th>
            <th className="p-4">Amount</th>
            <th className="p-4">Status</th>
            <th className="p-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-800">
          {invoices.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-6 text-center text-slate-400">
                No fee invoices assigned yet.
              </td>
            </tr>
          ) : (
            invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50/70 transition">
                <td className="p-4 font-mono text-xs font-semibold text-slate-700">{inv.receiptNo}</td>
                <td className="p-4 font-medium text-slate-900">{inv.title}</td>
                <td className="p-4 font-bold text-slate-900">₹{inv.amount.toLocaleString("en-IN")}</td>
                <td className="p-4">
                  {inv.status === "PAID" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> PAID
                    </span>
                  )}
                  {inv.status === "VERIFYING" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      <Clock className="w-3.5 h-3.5" /> Verifying UTR: {inv.utrNumber}
                    </span>
                  )}
                  {inv.status === "PENDING" && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      PENDING
                    </span>
                  )}
                </td>
                <td className="p-4 text-right">
                  {inv.status === "PENDING" && (
                    <button
                      type="button"
                      onClick={() => openPaytmModal(inv)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-sky-600 text-white rounded-xl hover:bg-sky-700 transition shadow-sm cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5" /> Pay via Paytm
                    </button>
                  )}
                  {inv.status === "PAID" && (
                    <button
                      type="button"
                      onClick={() => setReceiptInvoice(inv)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print Receipt
                    </button>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Paytm Business QR Payment Modal */}
      {activeInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-sky-600 to-indigo-700 text-white flex items-center justify-between">
              <div>
                <h4 className="font-bold text-base">Paytm Business Fee Payment</h4>
                <p className="text-xs text-sky-100">{activeInvoice.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveInvoice(null)}
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {err && (
                <div className="p-3 text-xs text-red-700 bg-red-50 rounded-xl border border-red-200">{err}</div>
              )}

              <div className="text-center bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <p className="text-xs uppercase tracking-wider text-slate-500">Payable Amount</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                  ₹{activeInvoice.amount.toLocaleString("en-IN")}
                </p>

                {qrDataUrl ? (
                  <div className="mt-3 flex flex-col items-center">
                    <img
                      src={qrDataUrl}
                      alt="Paytm Business QR Code"
                      className="w-48 h-48 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
                    />
                    <p className="text-xs font-semibold text-slate-700 mt-2">{merchantName}</p>
                    <p className="font-mono text-[11px] text-slate-500">{paytmUpiId}</p>
                    <a
                      href={upiLink}
                      className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-100 text-sky-800 text-xs font-semibold hover:bg-sky-200 transition"
                    >
                      Open in Paytm / UPI App <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 p-3 rounded-xl">
                    School Paytm Business UPI ID is not configured yet. Ask Admin to add it in Admin → Fees & Paytm.
                  </p>
                )}
              </div>

              <form onSubmit={handleSubmitUtr} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    Enter 12-Digit Paytm / UPI Reference (UTR)
                  </label>
                  <input
                    type="text"
                    required
                    minLength={6}
                    value={utrInput}
                    onChange={(e) => setUtrInput(e.target.value)}
                    placeholder="e.g. 433412987654"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting || !paytmUpiId}
                  className="w-full py-2.5 px-4 bg-sky-600 text-white text-sm font-semibold rounded-xl hover:bg-sky-700 disabled:opacity-50 transition cursor-pointer"
                >
                  {submitting ? "Submitting UTR..." : "Confirm Payment & Submit UTR"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900">{merchantName}</h4>
                <p className="text-xs text-slate-500">Official Student Fee Receipt</p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptInvoice(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Receipt No:</span>
                <span className="font-mono font-bold text-slate-900">{receiptInvoice.receiptNo}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Student:</span>
                <span className="font-semibold text-slate-900">{studentName} ({classLabel})</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Fee Title:</span>
                <span className="font-medium text-slate-900">{receiptInvoice.title}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Payment Mode:</span>
                <span className="text-slate-900">
                  {receiptInvoice.paymentMode === "PAYTM_UPI" ? "Paytm Business UPI" : "Cash"}
                  {receiptInvoice.utrNumber ? ` (${receiptInvoice.utrNumber})` : ""}
                </span>
              </div>
              <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl">
                <span className="font-bold text-emerald-900">Amount Paid</span>
                <span className="text-lg font-extrabold text-emerald-700">
                  ₹{receiptInvoice.amount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReceiptInvoice(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl cursor-pointer"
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
