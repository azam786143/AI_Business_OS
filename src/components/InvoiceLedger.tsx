import React from "react";
import { FileText, CheckCircle2, Clock, Plus, HelpCircle } from "lucide-react";
import { Invoice } from "../types";

interface InvoiceLedgerProps {
  invoices: Invoice[];
  pendingTotal: number;
  dailyTotal: number;
  onPayInvoice: (id: string) => void;
  highlight: boolean;
}

export default function InvoiceLedger({
  invoices,
  pendingTotal,
  dailyTotal,
  onPayInvoice,
  highlight,
}: InvoiceLedgerProps) {
  return (
    <div
      id="invoice-ledger-card"
      className={`card p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-[340px] ${
        highlight ? "pulse-highlight" : ""
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50/70 text-indigo-600 rounded-xl">
            <FileText className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold uppercase tracking-widest text-[11px] text-slate-400">
            Live Invoices Ledger
          </h3>
        </div>
        <div className="text-[10px] font-mono text-slate-400">
          Daily: <span className="text-slate-800 font-bold font-mono">₹{dailyTotal.toLocaleString()}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mb-4 shrink-0">
        <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-100/50">
          <p className="text-[10px] font-bold font-display text-slate-400 uppercase tracking-wider">
            Pending Collection
          </p>
          <p className="text-sm font-bold font-mono text-indigo-600 mt-0.5">
            ₹{pendingTotal.toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-100/50">
          <p className="text-[10px] font-bold font-display text-slate-400 uppercase tracking-wider">
            Billed Today
          </p>
          <p className="text-sm font-bold font-mono text-emerald-600 mt-0.5">
            ₹{dailyTotal.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Scrollable invoice stack */}
      <div className="flex-1 overflow-y-auto min-h-0 space-y-2.5 pr-1">
        {invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-sm py-4">
            <HelpCircle className="w-8 h-8 text-slate-300 mb-1" />
            <p>No invoices created yet.</p>
          </div>
        ) : (
          invoices.map((inv) => {
            // Create nice short initials for the aesthetic avatar bubble
            const initials = inv.customer
              ? inv.customer.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase()
              : "CO";
            return (
              <div
                key={inv.id}
                className="flex items-center justify-between p-2.5 bg-slate-50/40 rounded-xl hover:bg-slate-50 border border-slate-100/50 transition-all duration-200"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200/50 flex items-center justify-center text-slate-600 font-display font-bold text-[10px] shrink-0">
                    {initials}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 line-clamp-1">
                      {inv.customer}
                    </h4>
                    <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-mono">
                      <span>{inv.id}</span>
                      <span>•</span>
                      <span>{inv.timestamp}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold font-mono text-slate-800">
                    ₹{inv.amount.toLocaleString()}
                  </span>
                  {inv.status === "Pending" && (
                    <button
                      onClick={() => onPayInvoice(inv.id)}
                      className="text-[9px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-2 py-1 rounded transition-colors"
                    >
                      Collect
                    </button>
                  )}
                  {inv.status === "Paid" && (
                    <span className="text-[9px] font-mono font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      Settled
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
